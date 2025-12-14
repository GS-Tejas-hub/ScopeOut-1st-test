import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAIProvider } from './providers/openai.provider';
import { ClassificationResult } from './dto/process-ai.dto';
import { getThinkerPrompt } from './prompts';
import { FilesService } from '../files/files.service';

@Injectable()
export class AiClassifier {
    constructor(
        private readonly openAIProvider: OpenAIProvider,
        private readonly configService: ConfigService,
        private readonly filesService: FilesService,
    ) { }

    async classify(
        prompt: string,
        context?: any,
        attachments?: Array<{ name: string; type: string; url?: string; path?: string }>,
    ): Promise<ClassificationResult> {
        // Step 0: Extract just the user's message if the prompt includes system context
        // The frontend sends prompts like "System prompt...\n\nUser: actual message"
        let userMessage = prompt;
        const userMatch = prompt.match(/User:\s*(.+)$/is);
        if (userMatch) {
            userMessage = userMatch[1].trim();
            console.log('[AiClassifier] Extracted user message:', userMessage.substring(0, 50));
        } else {
            console.log('[AiClassifier] Using full prompt for classification:', prompt.substring(0, 50));
        }

        // Step 1: Analyze context first - if context exists, it's likely not a general question
        const hasContext = context && Object.keys(context).length > 0;
        const hasAttachments = attachments && attachments.length > 0;
        const hasCanvasContext = context?.canvasState?.nodes?.length > 0;

        // Step 2: Process attachments if they exist
        let attachmentContent = '';
        if (hasAttachments) {
            try {
                const extractedTexts = await Promise.all(
                    attachments.map(async (attachment) => {
                        // Use GCS URL directly if it's a GCS URL, otherwise use path or construct from name
                        const filePathOrUrl = attachment.path ||
                            attachment.url ||
                            (attachment.name ? `./uploads/${attachment.name}` : null);

                        if (!filePathOrUrl) return null;

                        try {
                            if (attachment.type.includes('pdf')) {
                                return await this.filesService.extractTextFromPDF(filePathOrUrl);
                            } else if (attachment.type.includes('csv')) {
                                return await this.filesService.extractTextFromCSV(filePathOrUrl);
                            } else if (attachment.type.includes('docx') || attachment.type.includes('doc')) {
                                return await this.filesService.extractTextFromWord(filePathOrUrl);
                            } else if (attachment.type.includes('image') ||
                                attachment.type.includes('png') ||
                                attachment.type.includes('jpeg') ||
                                attachment.type.includes('jpg')) {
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

        // Step 3: Enhanced rule-based classification with context awareness
        // Use the extracted userMessage for proper classification
        const ruleBased = this.ruleBasedClassification(userMessage, hasContext, hasAttachments, hasCanvasContext);
        console.log('[AiClassifier] Rule-based classification result:', {
            userMessage: userMessage.substring(0, 100),
            hasContext,
            hasAttachments,
            hasCanvasContext,
            result: ruleBased
        });
        if (ruleBased.confidence > 0.8) {
            console.log('[AiClassifier] Using rule-based classification (high confidence)');
            return ruleBased;
        }

        // Step 4: For simple conversational messages, skip LLM classification entirely
        // This prevents the LLM from over-classifying simple questions as 'think'
        if (ruleBased.intent === 'general' && ruleBased.confidence >= 0.7) {
            console.log('[AiClassifier] Simple conversational message - skipping LLM, using general intent');
            return {
                ...ruleBased,
                confidence: 0.9, // Boost confidence for general intent
            };
        }

        // Step 5: LLM-based classification with attachment context (only for complex messages)
        try {
            const enhancedPrompt = hasAttachments
                ? `${prompt}\n\n[Attachment Content]:\n${attachmentContent.substring(0, 2000)}`
                : prompt;

            const classificationPrompt = getThinkerPrompt({
                prompt: enhancedPrompt,
                context: {
                    ...context,
                    hasAttachments,
                    attachmentCount: attachments?.length || 0,
                }
            });

            const response = await this.openAIProvider.generate(classificationPrompt, {
                temperature: 0.3,
                maxTokens: 500,
            });

            // Try to parse JSON response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                console.log('[AiClassifier] LLM classification result:', parsed.intent);
                return {
                    intent: this.mapIntent(parsed.intent),
                    confidence: 0.85,
                    reasoning: parsed.reasoning || 'LLM-based classification with context analysis',
                };
            }
        } catch (error) {
            console.error('Error in LLM classification, using rule-based:', error);
        }

        // Fallback to rule-based if LLM fails
        return ruleBased;
    }

    private ruleBasedClassification(
        prompt: string,
        hasContext: boolean = false,
        hasAttachments: boolean = false,
        hasCanvasContext: boolean = false,
    ): ClassificationResult {
        const lowerPrompt = prompt.toLowerCase();

        // IMPORTANT: Route all "generate/create UI" requests to 'general' 
        // so they use the new thinking → planning → await action flow
        // This gives users control over when to execute the plan
        if (
            /generate.*ui|create.*ui|build.*ui|make.*ui|design.*ui|ui.*for|ui.*of/i.test(
                lowerPrompt,
            )
        ) {
            return {
                intent: 'general',
                confidence: 0.95,
                reasoning: 'UI generation request - using planning flow',
            };
        }

        // Design intent - only for non-UI-generation design tasks
        if (
            /wireframe|mockup|prototype|layout/i.test(
                lowerPrompt,
            )
        ) {
            return {
                intent: 'design',
                confidence: 0.9,
                reasoning: 'Contains design keywords (non-UI-generation)',
            };
        }

        // Persona intent
        if (
            /persona|user.*profile|character|role|create.*person|target.*user/.test(
                lowerPrompt,
            )
        ) {
            return {
                intent: 'persona',
                confidence: 0.9,
                reasoning: 'Contains persona-related keywords',
            };
        }

        // Planning intent
        if (
            /plan|steps|roadmap|strategy|approach|workflow|process|how.*to|guide/.test(
                lowerPrompt,
            )
        ) {
            return {
                intent: 'plan',
                confidence: 0.85,
                reasoning: 'Contains planning-related keywords',
            };
        }

        // Thinking/analysis intent
        if (
            /analyze|think|reason|consider|evaluate|assess|explain.*why|what.*should/.test(
                lowerPrompt,
            )
        ) {
            return {
                intent: 'think',
                confidence: 0.85,
                reasoning: 'Contains thinking/analysis keywords',
            };
        }

        // Problem-solving intent
        if (
            /solve|fix|resolve|debug|issue|problem|error|troubleshoot/.test(
                lowerPrompt,
            )
        ) {
            return {
                intent: 'solve',
                confidence: 0.85,
                reasoning: 'Contains problem-solving keywords',
            };
        }

        // Simple conversational messages should ALWAYS be general
        // This includes greetings, simple questions, casual chat
        const isSimpleConversational =
            lowerPrompt.length < 100 && // Short messages
            (
                /^(hi|hello|hey|greetings|good morning|good afternoon|good evening|what's up|howdy)/i.test(lowerPrompt) ||
                /\?$/.test(prompt.trim()) || // Ends with question mark
                /^(what|who|where|when|why|how|can you|could you|tell me|explain|describe|help)/i.test(lowerPrompt) ||
                /^(thanks|thank you|ok|okay|sure|great|nice|cool|awesome)/i.test(lowerPrompt) ||
                !/design|create|build|make|develop|implement|plan|analyze|persona|solve|fix/.test(lowerPrompt) // No action keywords
            );

        if (isSimpleConversational) {
            return {
                intent: 'general',
                confidence: 0.9,
                reasoning: 'Simple conversational message - direct response',
            };
        }

        // If context exists (canvas with actual nodes, attachments, etc.), it's likely needs analysis
        if (hasCanvasContext || hasAttachments) {
            return {
                intent: 'think',
                confidence: 0.6,
                reasoning: 'Has meaningful context - requires analysis',
            };
        }

        // Default to general for everything else
        return {
            intent: 'general',
            confidence: 0.7,
            reasoning: 'General conversation - direct response',
        };
    }

    private mapIntent(intent: string): ClassificationResult['intent'] {
        const intentMap: Record<string, ClassificationResult['intent']> = {
            analyze: 'think',
            plan: 'plan',
            design: 'design',
            solve: 'solve',
            persona: 'persona',
            clarify: 'think',
        };

        return intentMap[intent.toLowerCase()] || 'general';
    }
}

