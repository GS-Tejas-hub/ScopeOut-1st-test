import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import { AiClassifier } from './ai.classifier';
import { AiPipeline } from './ai.pipeline';
import { OpenAIProvider } from './providers/openai.provider';
import { ClaudeProvider } from './providers/claude.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { AIProviderInterface } from './providers/ai-provider.interface';
import { ProcessAiResponse } from './dto/process-ai.dto';
import { AIProvider } from './dto/process-ai.dto';
import { FilesService } from '../files/files.service';

@Injectable()
export class AiService {
    constructor(
        private readonly classifier: AiClassifier,
        private readonly pipeline: AiPipeline,
        private readonly openAIProvider: OpenAIProvider,
        private readonly claudeProvider: ClaudeProvider,
        private readonly geminiProvider: GeminiProvider,
        private readonly configService: ConfigService,
        private readonly filesService: FilesService,
    ) { }

    getProvider(provider: AIProvider): AIProviderInterface {
        switch (provider) {
            case AIProvider.OPENAI:
                return this.openAIProvider;
            case AIProvider.CLAUDE:
                return this.claudeProvider;
            case AIProvider.GEMINI:
                return this.geminiProvider;
            default:
                const defaultProvider = this.configService.get<string>(
                    'AI_DEFAULT_PROVIDER',
                    'openai',
                );
                return this.getProvider(defaultProvider as AIProvider);
        }
    }

    shouldUseReactUI(prompt: string, requirements: any): boolean {
        // Use React UI for complex applications
        const complexApps = ['swiggy', 'uber', 'airbnb', 'social media', 'marketplace', 'dashboard', 'enterprise'];
        const lowerPrompt = prompt.toLowerCase();

        // Check if it's a complex app
        if (complexApps.some(app => lowerPrompt.includes(app))) {
            return true;
        }

        // Check requirements for React preference
        if (requirements.tech_preferences && requirements.tech_preferences.includes('react')) {
            return true;
        }

        // Default to React for modern app requests
        return false;
    }

    async processPrompt(
        provider: AIProvider,
        prompt: string,
        context?: any,
        conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>,
        attachments?: Array<{ name: string; type: string; url?: string; path?: string }>,
    ): Promise<ProcessAiResponse> {
        const providerInstance = this.getProvider(provider);

        // Step 1: Process attachments if they exist
        let attachmentContent = '';
        const processedAttachments = attachments || context?.attachments || [];

        if (processedAttachments.length > 0) {
            try {
                const extractedTexts = await Promise.all(
                    processedAttachments.map(async (attachment: any) => {
                        // Use GCS URL directly if it's a GCS URL, otherwise use path or construct from name
                        const filePathOrUrl = attachment.path ||
                            attachment.url ||
                            (attachment.name ? `./uploads/${attachment.name}` : null);

                        if (!filePathOrUrl) return null;

                        try {
                            if (attachment.type?.includes('pdf')) {
                                return await this.filesService.extractTextFromPDF(filePathOrUrl);
                            } else if (attachment.type?.includes('csv')) {
                                return await this.filesService.extractTextFromCSV(filePathOrUrl);
                            } else if (attachment.type?.includes('docx') || attachment.type?.includes('doc')) {
                                return await this.filesService.extractTextFromWord(filePathOrUrl);
                            } else if (attachment.type?.includes('image') ||
                                attachment.type?.includes('png') ||
                                attachment.type?.includes('jpeg') ||
                                attachment.type?.includes('jpg')) {
                                return await this.filesService.extractTextFromImage(filePathOrUrl);
                            }
                        } catch (error) {
                            console.error(`Error processing attachment ${attachment.name}:`, error);
                            return null;
                        }
                        return null;
                    }),
                );

                attachmentContent = extractedTexts
                    .filter(text => text !== null)
                    .join('\n\n---\n\n');
            } catch (error) {
                console.error('Error processing attachments:', error);
            }
        }

        // Step 2: Analyze context and classify intent (with attachments)
        const classification = await this.classifier.classify(
            prompt,
            context,
            processedAttachments,
        );

        // Step 3: Route based on classified intent using switch case
        switch (classification.intent) {
            case 'general':
                // General queries - direct response (only when no context)
                const generalResponse = await this.pipeline.generateGeneral(
                    prompt,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );
                return {
                    intent: 'general',
                    response: generalResponse,
                    phase: 'complete',
                };

            case 'think':
                // Thinking-only queries
                const thinking = await this.pipeline.think(
                    prompt,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );

                // If nextStep is "execute", actually generate a response
                if (thinking.nextStep === 'execute') {
                    const generalResponse = await this.pipeline.generateGeneral(
                        prompt,
                        context,
                        providerInstance,
                        attachmentContent,
                        processedAttachments,
                    );
                    return {
                        intent: 'think',
                        thinking,
                        response: generalResponse,
                        phase: 'complete',
                    };
                }

                // If nextStep is not "execute", just return thinking
                return {
                    intent: 'think',
                    thinking,
                    phase: 'complete',
                };

            case 'plan':
            case 'solve':
                // Planning queries (think + plan)
                const planThinking = await this.pipeline.think(
                    prompt,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );
                const plan = await this.pipeline.plan(
                    prompt,
                    planThinking,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );
                return {
                    intent: classification.intent,
                    thinking: planThinking,
                    plan,
                    phase: 'complete',
                };

            case 'design':
                // Design queries with intelligent requirement gathering
                // Step 1: Gather requirements intelligently FIRST (before thinking/planning)
                const requirements = await this.pipeline.gatherRequirements(
                    prompt,
                    conversationHistory || [],
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );

                // If requirements are incomplete, ask questions IMMEDIATELY
                if (requirements.type === 'question') {
                    return {
                        intent: 'design',
                        requirements,
                        phase: 'gathering_requirements',
                        conversation_context: conversationHistory || [],
                    };
                }

                // Step 2: NOW that we have complete requirements, start thinking
                const designThinking = await this.pipeline.think(
                    prompt,
                    { ...context, requirements: requirements.gathered_requirements },
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );

                // Step 3: Plan based on thinking
                const designPlan = await this.pipeline.plan(
                    prompt,
                    designThinking,
                    { ...context, requirements: requirements.gathered_requirements },
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );

                // Step 4: Generate design specifications
                const design = await this.pipeline.executeDesign(
                    prompt,
                    designThinking,
                    designPlan,
                    { ...context, requirements: requirements.gathered_requirements },
                    providerInstance,
                );

                // Step 5: Generate HTML/CSS for simple designs or React UI for complex apps
                const useReactUI = this.shouldUseReactUI(prompt, requirements.gathered_requirements);

                if (useReactUI) {
                    const reactUI = await this.pipeline.generateReactUI(
                        prompt,
                        requirements.gathered_requirements,
                        designThinking,
                        designPlan,
                        { ...context, requirements: requirements.gathered_requirements },
                        providerInstance,
                    );
                    return {
                        intent: 'design',
                        thinking: designThinking,
                        plan: designPlan,
                        design,
                        react_ui: reactUI,
                        phase: 'complete',
                    };
                } else {
                    const htmlCss = await this.pipeline.executeHtmlCss(
                        prompt,
                        designThinking,
                        designPlan,
                        { ...context, requirements: requirements.gathered_requirements },
                        providerInstance,
                    );
                    return {
                        intent: 'design',
                        thinking: designThinking,
                        plan: designPlan,
                        design,
                        html_css: htmlCss,
                        phase: 'complete',
                    };
                }

            case 'persona':
                // Persona queries (full pipeline)
                const personaThinking = await this.pipeline.think(
                    prompt,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );
                const personaPlan = await this.pipeline.plan(
                    prompt,
                    personaThinking,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );
                const persona = await this.pipeline.executePersona(
                    prompt,
                    personaThinking,
                    personaPlan,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );
                return {
                    intent: 'persona',
                    thinking: personaThinking,
                    plan: personaPlan,
                    persona,
                    phase: 'complete',
                };

            default:
                // Fallback to general
                const fallbackResponse = await this.pipeline.generateGeneral(
                    prompt,
                    context,
                    providerInstance,
                    attachmentContent,
                    processedAttachments,
                );
                return {
                    intent: 'general',
                    response: fallbackResponse,
                    phase: 'complete',
                };
        }
    }

    processPromptStream(
        provider: AIProvider,
        prompt: string,
        context?: any,
        conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>,
        attachments?: Array<{ name: string; type: string; url?: string; path?: string }>,
    ): Observable<ProcessAiResponse> {
        return new Observable((subscriber) => {
            (async () => {
                try {
                    const providerInstance = this.getProvider(provider);

                    // Step 1: Process attachments if they exist
                    let attachmentContent = '';
                    const processedAttachments = attachments || context?.attachments || [];

                    if (processedAttachments.length > 0) {
                        try {
                            const extractedTexts = await Promise.all(
                                processedAttachments.map(async (attachment: any) => {
                                    // Use GCS URL directly if it's a GCS URL, otherwise use path or construct from name
                                    const filePathOrUrl = attachment.path ||
                                        attachment.url ||
                                        (attachment.name ? `./uploads/${attachment.name}` : null);

                                    if (!filePathOrUrl) return null;

                                    try {
                                        if (attachment.type?.includes('pdf')) {
                                            return await this.filesService.extractTextFromPDF(filePathOrUrl);
                                        } else if (attachment.type?.includes('csv')) {
                                            return await this.filesService.extractTextFromCSV(filePathOrUrl);
                                        } else if (attachment.type?.includes('docx') || attachment.type?.includes('doc')) {
                                            return await this.filesService.extractTextFromWord(filePathOrUrl);
                                        } else if (attachment.type?.includes('image') ||
                                            attachment.type?.includes('png') ||
                                            attachment.type?.includes('jpeg') ||
                                            attachment.type?.includes('jpg')) {
                                            return await this.filesService.extractTextFromImage(filePathOrUrl);
                                        }
                                    } catch (error) {
                                        console.error(`Error processing attachment ${attachment.name}:`, error);
                                        return null;
                                    }
                                    return null;
                                }),
                            );

                            attachmentContent = extractedTexts
                                .filter(text => text !== null)
                                .join('\n\n---\n\n');
                        } catch (error) {
                            console.error('Error processing attachments:', error);
                        }
                    }

                    // Step 2: Analyze context and classify intent (with attachments)
                    const classification = await this.classifier.classify(
                        prompt,
                        context,
                        processedAttachments,
                    );

                    // Step 3: Route based on classified intent using switch case
                    switch (classification.intent) {
                        case 'general':
                            // General queries - FIRST think, THEN check complexity, THEN plan or respond

                            // Phase 1: Start thinking
                            subscriber.next({
                                intent: 'general',
                                phase: 'thinking',
                                thinking: '',
                            });

                            // Generate real thinking/reasoning
                            const { getThinkingStreamPrompt, getGeneralPrompt, getComplexityCheckPrompt, getPlanGenerationPrompt } = await import('./prompts');
                            const thinkingPromptText = getThinkingStreamPrompt({
                                prompt,
                                context,
                                conversationHistory,
                            });

                            // Stream the thinking
                            let thinkingContent = '';
                            const thinkingStream = providerInstance.generateStream(thinkingPromptText, {
                                temperature: 0.7,
                                maxTokens: 300,
                            });

                            await new Promise<void>((resolve, reject) => {
                                thinkingStream.subscribe({
                                    next: (chunk: string) => {
                                        thinkingContent += chunk;
                                        subscriber.next({
                                            intent: 'general',
                                            phase: 'thinking',
                                            thinking: thinkingContent,
                                        });
                                    },
                                    complete: () => {
                                        // Thinking complete
                                        subscriber.next({
                                            intent: 'general',
                                            phase: 'thinking_complete',
                                            thinking: thinkingContent,
                                        });
                                        resolve();
                                    },
                                    error: (err) => reject(err),
                                });
                            });

                            // Phase 2: Check if this is a complex task
                            const complexityPrompt = getComplexityCheckPrompt({
                                prompt,
                                thinking: thinkingContent,
                            });

                            let isComplex = false;
                            try {
                                const complexityResponse = await providerInstance.generate(complexityPrompt, {
                                    temperature: 0.3,
                                    maxTokens: 100,
                                });
                                const complexityData = JSON.parse(complexityResponse.replace(/```json\n?|\n?```/g, '').trim());
                                isComplex = complexityData.isComplex === true;
                                console.log('[AiService] Complexity check:', complexityData);
                            } catch (err) {
                                console.error('[AiService] Failed to parse complexity check:', err);
                                isComplex = false;
                            }

                            if (isComplex) {
                                // Phase 3a: Generate plan for complex tasks
                                subscriber.next({
                                    intent: 'general',
                                    phase: 'planning',
                                    thinking: thinkingContent,
                                    isComplex: true,
                                    plan: { summary: '', steps: [] },
                                });

                                const planPrompt = getPlanGenerationPrompt({
                                    prompt,
                                    thinking: thinkingContent,
                                    context,
                                });

                                let planContent = '';
                                const planStream = providerInstance.generateStream(planPrompt, {
                                    temperature: 0.7,
                                    maxTokens: 1000,
                                });

                                await new Promise<void>((resolve, reject) => {
                                    planStream.subscribe({
                                        next: (chunk: string) => {
                                            planContent += chunk;
                                            // Try to parse partial JSON to show progress
                                            subscriber.next({
                                                intent: 'general',
                                                phase: 'planning',
                                                thinking: thinkingContent,
                                                isComplex: true,
                                            });
                                        },
                                        complete: () => resolve(),
                                        error: (err) => reject(err),
                                    });
                                });

                                // Parse the complete plan
                                let parsedPlan = { summary: '', steps: [] as any[] };
                                try {
                                    parsedPlan = JSON.parse(planContent.replace(/```json\n?|\n?```/g, '').trim());
                                    console.log('[AiService] Successfully parsed plan:', parsedPlan.summary);
                                } catch (err) {
                                    console.error('[AiService] Failed to parse plan:', err);
                                    parsedPlan = {
                                        summary: 'Plan generation in progress',
                                        steps: [{ step: 1, title: 'Processing', description: 'Analyzing your request...' }]
                                    };
                                }

                                // Plan complete - await user action - THIS IS WHERE WE STOP
                                console.log('[AiService] *** STOPPING AT awaiting_action - waiting for user ***');
                                subscriber.next({
                                    intent: 'general',
                                    phase: 'awaiting_action',
                                    thinking: thinkingContent,
                                    isComplex: true,
                                    plan: parsedPlan,
                                });
                                console.log('[AiService] *** Completing stream - no more processing ***');
                                subscriber.complete();
                                return;
                            }

                            // Phase 3b: Simple task - generate response directly
                            subscriber.next({
                                intent: 'general',
                                phase: 'responding',
                                thinking: thinkingContent,
                                isComplex: false,
                                response: '',
                            });

                            const promptText = getGeneralPrompt({
                                prompt,
                                context,
                                attachmentContent,
                                attachments: processedAttachments,
                                conversationHistory,
                            });
                            const responseStream = providerInstance.generateStream(promptText);

                            let fullResponse = '';
                            responseStream.subscribe({
                                next: (chunk: string) => {
                                    fullResponse += chunk;
                                    subscriber.next({
                                        intent: 'general',
                                        phase: 'responding',
                                        thinking: thinkingContent,
                                        isComplex: false,
                                        response: fullResponse,
                                    });
                                },
                                complete: () => {
                                    subscriber.next({
                                        intent: 'general',
                                        phase: 'complete',
                                        thinking: thinkingContent,
                                        isComplex: false,
                                        response: fullResponse,
                                    });
                                    subscriber.complete();
                                },
                                error: (err) => subscriber.error(err),
                            });
                            return;

                        case 'design':
                            // Step 1: Gather requirements FIRST (before thinking/planning)
                            subscriber.next({
                                intent: classification.intent,
                                phase: 'gathering_requirements',
                            });

                            const requirements = await this.pipeline.gatherRequirements(
                                prompt,
                                conversationHistory || [],
                                context,
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            // If requirements incomplete, ask questions IMMEDIATELY
                            if (requirements.type === 'question') {
                                subscriber.next({
                                    intent: 'design',
                                    requirements,
                                    phase: 'gathering_requirements',
                                    conversation_context: conversationHistory || [],
                                });
                                subscriber.complete();
                                return;
                            }

                            // Step 2: NOW that we have complete requirements, start thinking
                            subscriber.next({
                                intent: classification.intent,
                                phase: 'thinking',
                            });

                            const thinking = await this.pipeline.think(
                                prompt,
                                { ...context, requirements: requirements.gathered_requirements },
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            subscriber.next({
                                intent: classification.intent,
                                thinking,
                                phase: 'planning',
                            });

                            // Step 3: Plan based on thinking
                            const plan = await this.pipeline.plan(
                                prompt,
                                thinking,
                                { ...context, requirements: requirements.gathered_requirements },
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            subscriber.next({
                                intent: classification.intent,
                                thinking,
                                plan,
                                phase: 'executing',
                            });

                            // Step 4: Generate design
                            const design = await this.pipeline.executeDesign(
                                prompt,
                                thinking,
                                plan,
                                { ...context, requirements: requirements.gathered_requirements },
                                providerInstance,
                            );

                            // Step 5: Decide on HTML/CSS vs React UI
                            const useReactUI = this.shouldUseReactUI(prompt, requirements.gathered_requirements);

                            if (useReactUI) {
                                const reactUI = await this.pipeline.generateReactUI(
                                    prompt,
                                    requirements.gathered_requirements,
                                    thinking,
                                    plan,
                                    { ...context, requirements: requirements.gathered_requirements },
                                    providerInstance,
                                );

                                subscriber.next({
                                    intent: 'design',
                                    thinking,
                                    plan,
                                    design,
                                    react_ui: reactUI,
                                    phase: 'complete',
                                });
                            } else {
                                const htmlCss = await this.pipeline.executeHtmlCss(
                                    prompt,
                                    thinking,
                                    plan,
                                    { ...context, requirements: requirements.gathered_requirements },
                                    providerInstance,
                                );

                                subscriber.next({
                                    intent: 'design',
                                    thinking,
                                    plan,
                                    design,
                                    html_css: htmlCss,
                                    phase: 'complete',
                                });
                            }
                            break;

                        case 'plan':
                        case 'solve':
                            // Planning queries (think + plan)
                            subscriber.next({
                                intent: classification.intent,
                                phase: 'thinking',
                            });

                            const streamThinking = await this.pipeline.think(
                                prompt,
                                context,
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            subscriber.next({
                                intent: classification.intent,
                                thinking: streamThinking,
                                phase: 'planning',
                            });

                            const streamPlan = await this.pipeline.plan(
                                prompt,
                                streamThinking,
                                context,
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            subscriber.next({
                                intent: classification.intent,
                                thinking: streamThinking,
                                plan: streamPlan,
                                phase: 'complete',
                            });
                            break;

                        case 'persona':
                            // Persona queries (full pipeline)
                            subscriber.next({
                                intent: classification.intent,
                                phase: 'thinking',
                            });

                            const personaStreamThinking = await this.pipeline.think(
                                prompt,
                                context,
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            subscriber.next({
                                intent: classification.intent,
                                thinking: personaStreamThinking,
                                phase: 'planning',
                            });

                            const personaStreamPlan = await this.pipeline.plan(
                                prompt,
                                personaStreamThinking,
                                context,
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            subscriber.next({
                                intent: classification.intent,
                                thinking: personaStreamThinking,
                                plan: personaStreamPlan,
                                phase: 'executing',
                            });

                            const streamPersona = await this.pipeline.executePersona(
                                prompt,
                                personaStreamThinking,
                                personaStreamPlan,
                                context,
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            subscriber.next({
                                intent: 'persona',
                                thinking: personaStreamThinking,
                                plan: personaStreamPlan,
                                persona: streamPersona,
                                phase: 'complete',
                            });
                            break;

                        case 'think':
                            // Thinking-only queries
                            subscriber.next({
                                intent: classification.intent,
                                phase: 'thinking',
                            });

                            const thinkOnly = await this.pipeline.think(
                                prompt,
                                context,
                                providerInstance,
                                attachmentContent,
                                processedAttachments,
                            );

                            // If nextStep is "execute", actually generate a response
                            if (thinkOnly.nextStep === 'execute') {
                                subscriber.next({
                                    intent: 'think',
                                    thinking: thinkOnly,
                                    phase: 'executing',
                                });

                                const { getGeneralPrompt } = await import('./prompts');
                                const executePromptText = getGeneralPrompt({
                                    prompt,
                                    context,
                                    attachmentContent,
                                    attachments: processedAttachments,
                                });
                                const executeStream = providerInstance.generateStream(executePromptText);

                                let executeResponse = '';
                                executeStream.subscribe({
                                    next: (chunk: string) => {
                                        executeResponse += chunk;
                                        subscriber.next({
                                            intent: 'think',
                                            thinking: thinkOnly,
                                            response: executeResponse,
                                            phase: 'executing',
                                        });
                                    },
                                    complete: () => {
                                        subscriber.next({
                                            intent: 'think',
                                            thinking: thinkOnly,
                                            response: executeResponse,
                                            phase: 'complete',
                                        });
                                        subscriber.complete();
                                    },
                                    error: (err) => subscriber.error(err),
                                });
                                return;
                            }

                            // If nextStep is not "execute", just return thinking
                            subscriber.next({
                                intent: 'think',
                                thinking: thinkOnly,
                                phase: 'complete',
                            });
                            break;

                        default:
                            // Fallback to general
                            subscriber.next({
                                intent: 'general',
                                phase: 'executing',
                            });

                            const { getGeneralPrompt: getFallbackPrompt } = await import('./prompts');
                            const fallbackPromptText = getFallbackPrompt({
                                prompt,
                                context,
                                attachmentContent,
                                attachments: processedAttachments,
                            });
                            const fallbackStream = providerInstance.generateStream(fallbackPromptText);

                            let fallbackResponse = '';
                            fallbackStream.subscribe({
                                next: (chunk: string) => {
                                    fallbackResponse += chunk;
                                    subscriber.next({
                                        intent: 'general',
                                        response: fallbackResponse,
                                        phase: 'executing',
                                    });
                                },
                                complete: () => {
                                    subscriber.next({
                                        intent: 'general',
                                        response: fallbackResponse,
                                        phase: 'complete',
                                    });
                                    subscriber.complete();
                                },
                                error: (err) => subscriber.error(err),
                            });
                            return;
                    }

                    subscriber.complete();
                } catch (error) {
                    subscriber.error(error);
                }
            })();
        });
    }

    /**
     * Runs the Design Agent to generate stunning HTML/CSS/JS landing pages
     * Called when user clicks "Run" on a design plan
     * Returns structured data with multiple pages so the frontend can show rich UI
     */
    runDesignAgent(
        provider: AIProvider,
        originalPrompt: string,
        plan?: {
            summary?: string;
            steps?: Array<{ step: number; title: string; description: string }>;
        },
        conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>,
    ): Observable<{
        phase: 'generating' | 'complete' | 'error';
        progress?: number;
        // Structured design result
        designResult?: {
            designTitle: string;
            designDescription: string;
            implementationApproach: string[];
            htmlPages: Array<{ title: string; content: string }>;
            featuresDelivered: Array<{ category: string; items: string[] }>;
            summaryText: string;
        };
        // Legacy field for backward compatibility
        htmlContent?: string;
        error?: string;
        timeTaken?: string;
    }> {
        const startTime = Date.now();

        return new Observable((subscriber) => {
            (async () => {
                try {
                    const providerInstance = this.getProvider(provider);
                    const { getDesignAgentPrompt } = await import('./prompts');

                    // Emit starting phase
                    subscriber.next({
                        phase: 'generating',
                        progress: 0,
                    });

                    // Build the design agent prompt
                    const designPrompt = getDesignAgentPrompt({
                        originalPrompt,
                        planSummary: plan?.summary,
                        planSteps: plan?.steps,
                        conversationHistory,
                    });

                    console.log('[AiService] Running Design Agent for:', originalPrompt.substring(0, 50));

                    // Generate the design (JSON response expected)
                    // Use GPT-4o for better code generation quality (more widely available than gpt-4-turbo)
                    let fullResponse = '';
                    const designStream = providerInstance.generateStream(designPrompt, {
                        temperature: 0.7,
                        maxTokens: 4096, // Safe limit for output tokens
                        model: 'gpt-4o', // Use GPT-4o for better HTML/CSS generation
                    });

                    let progressCounter = 0;
                    await new Promise<void>((resolve, reject) => {
                        designStream.subscribe({
                            next: (chunk: string) => {
                                fullResponse += chunk;
                                progressCounter++;
                                // Send progress updates every few chunks
                                if (progressCounter % 10 === 0) {
                                    subscriber.next({
                                        phase: 'generating',
                                        progress: Math.min(90, progressCounter),
                                    });
                                }
                            },
                            complete: () => resolve(),
                            error: (err) => reject(err),
                        });
                    });

                    // Calculate time taken
                    const endTime = Date.now();
                    const durationMs = endTime - startTime;
                    const minutes = Math.floor(durationMs / 60000);
                    const seconds = Math.floor((durationMs % 60000) / 1000);
                    const timeTaken = minutes > 0 ? `${minutes}min ${seconds}sec` : `${seconds}sec`;

                    console.log('[AiService] Design Agent raw response length:', fullResponse.length);

                    // Try to parse as JSON
                    let designResult;
                    try {
                        // Clean up the response - remove markdown code blocks if present
                        let cleanedResponse = fullResponse.trim();
                        if (cleanedResponse.startsWith('```json')) {
                            cleanedResponse = cleanedResponse.slice(7);
                        } else if (cleanedResponse.startsWith('```')) {
                            cleanedResponse = cleanedResponse.slice(3);
                        }
                        if (cleanedResponse.endsWith('```')) {
                            cleanedResponse = cleanedResponse.slice(0, -3);
                        }
                        cleanedResponse = cleanedResponse.trim();

                        designResult = JSON.parse(cleanedResponse);
                        console.log('[AiService] Successfully parsed design JSON with', designResult.htmlPages?.length || 0, 'pages');
                    } catch (parseError) {
                        // Fallback: If JSON parsing fails, create a basic structure with the raw HTML
                        console.log('[AiService] JSON parse failed, using fallback structure');

                        // Try to extract HTML from the response
                        let extractedHtml = fullResponse;
                        const htmlMatch = fullResponse.match(/```html\s*([\s\S]*?)```/);
                        if (htmlMatch && htmlMatch[1]) {
                            extractedHtml = htmlMatch[1].trim();
                        }

                        designResult = {
                            designTitle: `Create a ${originalPrompt.split(' ').slice(0, 5).join(' ')} UI design`,
                            designDescription: `I'll create a modern, responsive UI based on your request. The design will feature clean aesthetics, intuitive navigation, and smooth animations.`,
                            implementationApproach: [
                                'Modern mobile-first responsive design',
                                'Clean, intuitive interface with smooth animations',
                                'Professional color scheme and typography',
                                'Interactive elements with hover effects',
                                'Optimized for all device sizes',
                            ],
                            htmlPages: [{
                                title: 'Home Page',
                                content: extractedHtml || '<html><body><h1>Design Preview</h1></body></html>',
                            }],
                            featuresDelivered: [
                                {
                                    category: 'Modern UI/UX Design',
                                    items: [
                                        'Mobile-first responsive design',
                                        'Gradient color scheme with vibrant colors',
                                        'Smooth animations and micro-interactions',
                                        'Card-based layout with modern shadows',
                                    ],
                                },
                            ],
                            summaryText: `I've successfully created a comprehensive UI design based on your request. The design follows modern web conventions with a clean, intuitive interface.`,
                        };
                    }

                    // Send completion with the structured design result
                    subscriber.next({
                        phase: 'complete',
                        progress: 100,
                        designResult,
                        htmlContent: designResult.htmlPages?.[0]?.content || '',
                        timeTaken,
                    });
                    subscriber.complete();

                } catch (error) {
                    console.error('[AiService] Design Agent error:', error);
                    subscriber.next({
                        phase: 'error',
                        error: error.message || 'Failed to generate design',
                    });
                    subscriber.complete();
                }
            })();
        });
    }

    /**
     * Streaming version of executePrompt - sends progress updates in real-time
     */
    executePromptStream(
        provider: AIProvider,
        prompt: string,
    ): Observable<{ thinking?: string; plan?: Array<{ title: string; desc: string }>; executedSteps?: Array<{ step: { title: string; desc: string }; output: string }>; phase: 'thinking' | 'planning' | 'executing' | 'complete'; currentStep?: number; totalSteps?: number }> {
        return new Observable((subscriber) => {
            (async () => {
                try {
                    console.log('[executePromptStream] Starting with provider:', provider, 'prompt:', prompt.substring(0, 50));
                    const providerInstance = this.getProvider(provider);

                    // 1) Thinking phase
                    subscriber.next({ phase: 'thinking' });
                    console.log('[executePromptStream] Phase 1: Thinking...');
                    let thinking: string;
                    try {
                        const thinkingPrompt = `Think about how to achieve the following goal in concise steps: ${prompt}`;
                        thinking = await providerInstance.generate(thinkingPrompt, {
                            temperature: 0.5,
                            maxTokens: 500,
                        });
                        console.log('[executePromptStream] Thinking completed, length:', thinking?.length || 0);
                        subscriber.next({ thinking, phase: 'planning' });
                    } catch (error) {
                        console.error('[executePromptStream] Thinking phase error:', error);
                        subscriber.error(new Error(`Thinking phase failed: ${error.message}`));
                        return;
                    }

                    // 2) Plan phase (structured)
                    console.log('[executePromptStream] Phase 2: Planning...');
                    let planRaw: string;
                    try {
                        const planPrompt = `Create a numbered step-by-step plan (3-8 steps) to achieve: ${prompt}. Return JSON array of steps like [{"title":"...","desc":"..."}]. Only return the JSON array, no other text.`;
                        planRaw = await providerInstance.generate(planPrompt, {
                            temperature: 0.7,
                            maxTokens: 2000,
                        });
                        console.log('[executePromptStream] Plan raw response received, length:', planRaw?.length || 0);
                    } catch (error) {
                        console.error('[executePromptStream] Plan phase error:', error);
                        subscriber.error(new Error(`Plan phase failed: ${error.message}`));
                        return;
                    }

                    // Try to parse JSON; fallback to plain text
                    let plan: Array<{ title: string; desc: string }> = [];
                    try {
                        // Extract JSON from response (handle cases where LLM adds extra text)
                        const jsonMatch = planRaw.match(/\[[\s\S]*\]/);
                        if (jsonMatch) {
                            plan = JSON.parse(jsonMatch[0]);
                        } else {
                            plan = JSON.parse(planRaw);
                        }
                        console.log('[executePromptStream] Plan parsed successfully, steps:', plan.length);
                    } catch (e) {
                        console.warn('[executePromptStream] JSON parse failed, using fallback:', e.message);
                        // Fallback: create a simple plan from the raw response
                        const lines = planRaw.split('\n').filter(line => line.trim());
                        plan = lines.slice(0, 8).map((line, idx) => ({
                            title: `Step ${idx + 1}`,
                            desc: line.trim().replace(/^\d+[\.\)]\s*/, ''),
                        }));
                        if (plan.length === 0) {
                            plan = [{ title: 'Plan', desc: planRaw.substring(0, 200) }];
                        }
                        console.log('[executePromptStream] Fallback plan created, steps:', plan.length);
                    }

                    // Send plan update
                    subscriber.next({ thinking, plan, phase: 'executing', currentStep: 0, totalSteps: plan.length });

                    // 3) Execute steps sequentially
                    console.log('[executePromptStream] Phase 3: Executing', plan.length, 'steps...');
                    const executedSteps: Array<{ step: { title: string; desc: string }; output: string }> = [];
                    for (let i = 0; i < plan.length; i++) {
                        const step = plan[i];
                        try {
                            console.log(`[executePromptStream] Executing step ${i + 1}/${plan.length}: ${step.title}`);
                            subscriber.next({
                                thinking,
                                plan,
                                executedSteps: [...executedSteps],
                                phase: 'executing',
                                currentStep: i + 1,
                                totalSteps: plan.length
                            });

                            const executePrompt = `Execute this step for the user goal: ${prompt}. Step: ${step.title} — ${step.desc}. Provide code snippets or actionable output where relevant.`;
                            const detail = await providerInstance.generate(executePrompt, {
                                temperature: 0.7,
                                maxTokens: 2000,
                            });
                            executedSteps.push({ step, output: detail });
                            console.log(`[executePromptStream] Step ${i + 1} completed, output length:`, detail?.length || 0);

                            // Send update after each step
                            subscriber.next({
                                thinking,
                                plan,
                                executedSteps: [...executedSteps],
                                phase: 'executing',
                                currentStep: i + 1,
                                totalSteps: plan.length
                            });
                        } catch (error) {
                            console.error(`[executePromptStream] Step ${i + 1} error:`, error);
                            // Continue with other steps even if one fails
                            executedSteps.push({
                                step,
                                output: `Error executing this step: ${error.message}`
                            });
                            subscriber.next({
                                thinking,
                                plan,
                                executedSteps: [...executedSteps],
                                phase: 'executing',
                                currentStep: i + 1,
                                totalSteps: plan.length
                            });
                        }
                    }

                    // 4) Send final result
                    console.log('[executePromptStream] All phases completed, sending final result');
                    subscriber.next({
                        thinking,
                        plan,
                        executedSteps,
                        phase: 'complete',
                        currentStep: plan.length,
                        totalSteps: plan.length
                    });
                    subscriber.complete();
                } catch (error) {
                    console.error('[executePromptStream] Fatal error:', error);
                    subscriber.error(error);
                }
            })();
        });
    }

    /**
     * Simple execute prompt method following the boilerplate pattern
     * Returns: { thinking, plan, executedSteps }
     */
    async executePrompt(
        provider: AIProvider,
        prompt: string,
    ): Promise<{ thinking: string; plan: Array<{ title: string; desc: string }>; executedSteps: Array<{ step: { title: string; desc: string }; output: string }> }> {
        try {
            console.log('[executePrompt] Starting with provider:', provider, 'prompt:', prompt.substring(0, 50));
            const providerInstance = this.getProvider(provider);

            // 1) Thinking phase
            console.log('[executePrompt] Phase 1: Thinking...');
            let thinking: string;
            try {
                const thinkingPrompt = `Think about how to achieve the following goal in concise steps: ${prompt}`;
                thinking = await providerInstance.generate(thinkingPrompt, {
                    temperature: 0.5,
                    maxTokens: 500,
                });
                console.log('[executePrompt] Thinking completed, length:', thinking?.length || 0);
            } catch (error) {
                console.error('[executePrompt] Thinking phase error:', error);
                throw new Error(`Thinking phase failed: ${error.message}`);
            }

            // 2) Plan phase (structured)
            console.log('[executePrompt] Phase 2: Planning...');
            let planRaw: string;
            try {
                const planPrompt = `Create a numbered step-by-step plan (3-8 steps) to achieve: ${prompt}. Return JSON array of steps like [{"title":"...","desc":"..."}]. Only return the JSON array, no other text.`;
                planRaw = await providerInstance.generate(planPrompt, {
                    temperature: 0.7,
                    maxTokens: 2000,
                });
                console.log('[executePrompt] Plan raw response received, length:', planRaw?.length || 0);
            } catch (error) {
                console.error('[executePrompt] Plan phase error:', error);
                throw new Error(`Plan phase failed: ${error.message}`);
            }

            // Try to parse JSON; fallback to plain text
            let plan: Array<{ title: string; desc: string }> = [];
            try {
                // Extract JSON from response (handle cases where LLM adds extra text)
                const jsonMatch = planRaw.match(/\[[\s\S]*\]/);
                if (jsonMatch) {
                    plan = JSON.parse(jsonMatch[0]);
                } else {
                    plan = JSON.parse(planRaw);
                }
                console.log('[executePrompt] Plan parsed successfully, steps:', plan.length);
            } catch (e) {
                console.warn('[executePrompt] JSON parse failed, using fallback:', e.message);
                // Fallback: create a simple plan from the raw response
                const lines = planRaw.split('\n').filter(line => line.trim());
                plan = lines.slice(0, 8).map((line, idx) => ({
                    title: `Step ${idx + 1}`,
                    desc: line.trim().replace(/^\d+[\.\)]\s*/, ''),
                }));
                if (plan.length === 0) {
                    plan = [{ title: 'Plan', desc: planRaw.substring(0, 200) }];
                }
                console.log('[executePrompt] Fallback plan created, steps:', plan.length);
            }

            // 3) Execute steps sequentially
            console.log('[executePrompt] Phase 3: Executing', plan.length, 'steps...');
            const executedSteps: Array<{ step: { title: string; desc: string }; output: string }> = [];
            for (let i = 0; i < plan.length; i++) {
                const step = plan[i];
                try {
                    console.log(`[executePrompt] Executing step ${i + 1}/${plan.length}: ${step.title}`);
                    const executePrompt = `Execute this step for the user goal: ${prompt}. Step: ${step.title} — ${step.desc}. Provide code snippets or actionable output where relevant.`;
                    const detail = await providerInstance.generate(executePrompt, {
                        temperature: 0.7,
                        maxTokens: 2000,
                    });
                    executedSteps.push({ step, output: detail });
                    console.log(`[executePrompt] Step ${i + 1} completed, output length:`, detail?.length || 0);
                } catch (error) {
                    console.error(`[executePrompt] Step ${i + 1} error:`, error);
                    // Continue with other steps even if one fails
                    executedSteps.push({
                        step,
                        output: `Error executing this step: ${error.message}`
                    });
                }
            }

            // 4) Return structured result
            console.log('[executePrompt] All phases completed, returning result');
            const result = { thinking, plan, executedSteps };
            console.log('[executePrompt] Result summary - thinking:', result.thinking?.length, 'plan steps:', result.plan.length, 'executed steps:', result.executedSteps.length);
            return result;
        } catch (error) {
            console.error('[executePrompt] Fatal error:', error);
            throw error;
        }
    }
}

