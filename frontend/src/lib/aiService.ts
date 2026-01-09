import { processAI, processAIStreamWithCallback, AIProvider, ProcessAiResponse } from '../api/ai';

interface AIResponse {
    content: string;
    thinking?: string; // The AI's reasoning/thinking text
    isComplex?: boolean; // Whether this is a complex task requiring a plan
    plan?: {
        summary?: string;
        steps?: Array<{
            step: number;
            title: string;
            description: string;
        }>;
    };
    model: string;
    timestamp: string;
}

interface AIContext {
    selectedElement?: any;
    canvasState?: any;
    mode: 'ask' | 'agentic';
    prompt?: string;
    // Conversation history for session-based memory (clears on refresh)
    conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>;
    // Chat persistence fields - when provided, messages are saved to DB
    chatId?: string;
    userId?: string;
    projectId?: string;
}

class AIService {
    /**
     * Maps model names to backend AIProvider enum
     */
    private getProviderFromModel(model: string): AIProvider {
        const modelLower = model.toLowerCase();
        if (modelLower.includes('claude')) {
            return AIProvider.CLAUDE;
        }
        if (modelLower.includes('gemini')) {
            return AIProvider.GEMINI;
        }
        return AIProvider.OPENAI; // Default to OpenAI
    }

    /**
     * Maps backend provider to display model name
     */
    private getModelNameFromProvider(provider: AIProvider): string {
        switch (provider) {
            case AIProvider.CLAUDE:
                return 'Claude 3';
            case AIProvider.GEMINI:
                return 'Gemini 1.5';
            default:
                return 'GPT-4';
        }
    }

    /**
     * Uses backend /ai/process endpoint instead of direct API calls
     * This is more secure and allows for better control and monitoring
     */
    async askOpenAI(prompt: string, context?: AIContext): Promise<AIResponse> {
        return this.getAIResponseViaBackend(prompt, AIProvider.OPENAI, context);
    }

    async askClaude(prompt: string, context?: AIContext): Promise<AIResponse> {
        return this.getAIResponseViaBackend(prompt, AIProvider.CLAUDE, context);
    }

    async askGemini(prompt: string, context?: AIContext): Promise<AIResponse> {
        return this.getAIResponseViaBackend(prompt, AIProvider.GEMINI, context);
    }

    /**
     * Internal method to get AI response via backend
     */
    private async getAIResponseViaBackend(
        prompt: string,
        provider: AIProvider,
        context?: AIContext
    ): Promise<AIResponse> {
        try {
            // Build the full prompt with system context
            const systemPrompt = this.buildSystemPrompt(context);
            const fullPrompt = `${systemPrompt}\n\nUser: ${prompt}`;

            // Call backend endpoint
            const response = await processAI({
                provider,
                prompt: fullPrompt,
                context: {
                    selectedElement: context?.selectedElement,
                    canvasState: context?.canvasState,
                    mode: context?.mode,
                },
            });

            // DEBUG: Log the full response to see what we're getting
            console.log('[aiService] Full backend response:', JSON.stringify(response, null, 2));
            console.log('[aiService] Response intent:', response.intent);
            console.log('[aiService] Response phase:', response.phase);
            console.log('[aiService] Has response field:', !!response.response);
            console.log('[aiService] Response field length:', response.response?.length || 0);

            // Extract response content - check multiple possible fields
            let content = '';
            let thinkingText = '';

            // Extract thinking text if available (new: real AI thinking)
            if (typeof response.thinking === 'string' && response.thinking.length > 0) {
                thinkingText = response.thinking;
                console.log('[aiService] Extracted thinking text:', thinkingText.substring(0, 100));
            } else if (response.thinking?.reasoning && typeof response.thinking.reasoning === 'string') {
                thinkingText = response.thinking.reasoning;
                console.log('[aiService] Extracted thinking from reasoning field');
            }

            // Primary: direct response field (for 'general' intent)
            if (response.response && typeof response.response === 'string' && response.response.length > 0) {
                content = response.response;
                console.log('[aiService] Using response.response');
            }
            // Secondary: thinking response (structured thinking result with response)
            else if (response.thinking?.response && typeof response.thinking.response === 'string') {
                content = response.thinking.response;
                console.log('[aiService] Using response.thinking.response');
            }
            // Tertiary: plan array
            else if (response.plan && Array.isArray(response.plan) && response.plan.length > 0) {
                content = response.plan.map((step: any, i: number) =>
                    `${i + 1}. **${step.title}**: ${step.desc}`
                ).join('\n\n');
                console.log('[aiService] Using response.plan');
            }
            // Last resort: fallback message
            else {
                console.error('[aiService] No valid response content found in:', response);
                content = `I'm sorry, I couldn't process your request properly. The backend returned intent: ${response.intent}, phase: ${response.phase}. Please try again.`;
            }

            return {
                content,
                thinking: thinkingText || undefined,
                model: this.getModelNameFromProvider(provider),
                timestamp: new Date().toISOString(),
            };
        } catch (error: any) {
            console.error(`[aiService] AI API error (${provider}):`, error);
            throw new Error(`Failed to get response from ${this.getModelNameFromProvider(provider)}: ${error.message || 'Unknown error'}`);
        }
    }

    private buildSystemPrompt(context?: AIContext): string {
        let systemPrompt = `You are an AI assistant for a design and collaboration tool called Scopeout. You help users with design thinking, product development, and canvas-based workflows.

Current context:
- Mode: ${context?.mode || 'ask'}
- Canvas elements: ${context?.canvasState?.nodes?.length || 0} nodes
- Selected element: ${context?.selectedElement ? `${context.selectedElement.type} - ${context.selectedElement.data?.title || 'Untitled'}` : 'None'}

Instructions:
`;

        if (context?.mode === 'agentic') {
            systemPrompt += `
You are in AGENTIC mode. You can take actions on the canvas:
- If a specific element is selected, suggest modifications or improvements
- If no element is selected, suggest new elements to create
- Provide actionable suggestions that can be implemented
- Be specific about what changes to make
- Focus on design thinking and product development workflows
`;
        } else {
            systemPrompt += `
You are in ASK mode. Provide helpful answers and guidance:
- Answer questions about design thinking methodologies
- Explain product development concepts
- Provide tips for using the canvas effectively
- Help with brainstorming and ideation
- Be conversational and supportive
`;
        }

        return systemPrompt;
    }

    async getAIResponse(prompt: string, model: string, context?: AIContext): Promise<AIResponse> {
        // Map model name to provider and use backend
        const provider = this.getProviderFromModel(model);
        return this.getAIResponseViaBackend(prompt, provider, context);
    }

    /**
     * Streaming version - provides real-time updates as thinking and response are generated
     * This gives a "typing" effect where text appears live
     */
    async getAIResponseStreaming(
        prompt: string,
        model: string,
        context: AIContext | undefined,
        onUpdate: (update: {
            phase: 'thinking' | 'thinking_complete' | 'planning' | 'awaiting_action' | 'responding' | 'complete';
            thinking?: string;
            response?: string;
            isComplex?: boolean;
            plan?: {
                summary?: string;
                steps?: Array<{ step: number; title: string; description: string }>;
            };
        }) => void
    ): Promise<AIResponse> {
        const provider = this.getProviderFromModel(model);
        const systemPrompt = this.buildSystemPrompt(context);
        const fullPrompt = `${systemPrompt}\n\nUser: ${prompt}`;

        let finalThinking = '';
        let finalResponse = '';
        let finalIsComplex = false;
        let finalPlan: { summary?: string; steps?: Array<{ step: number; title: string; description: string }> } | undefined;

        const response = await processAIStreamWithCallback(
            {
                provider,
                prompt: fullPrompt,
                context: {
                    selectedElement: context?.selectedElement,
                    canvasState: context?.canvasState,
                    mode: context?.mode,
                },
                // Pass conversation history for context (session-based memory)
                conversation_history: context?.conversationHistory,
                // Chat persistence fields - backend saves messages when provided
                chatId: context?.chatId,
                userId: context?.userId,
                projectId: context?.projectId,
            },
            (chunk: ProcessAiResponse) => {
                // Extract thinking text
                if (typeof chunk.thinking === 'string') {
                    finalThinking = chunk.thinking;
                }

                // Extract response text
                if (chunk.response) {
                    finalResponse = chunk.response;
                }

                // Extract complexity flag
                if (chunk.isComplex !== undefined) {
                    finalIsComplex = chunk.isComplex;
                }

                // Extract plan data
                if (chunk.plan) {
                    finalPlan = chunk.plan;
                }

                // Map backend phase to UI phase
                let uiPhase: 'thinking' | 'thinking_complete' | 'planning' | 'awaiting_action' | 'responding' | 'complete' = 'thinking';
                if (chunk.phase === 'thinking') {
                    uiPhase = 'thinking';
                } else if (chunk.phase === 'thinking_complete') {
                    uiPhase = 'thinking_complete';
                } else if (chunk.phase === 'planning') {
                    uiPhase = 'planning';
                } else if (chunk.phase === 'awaiting_action') {
                    uiPhase = 'awaiting_action';
                } else if (chunk.phase === 'responding') {
                    uiPhase = 'responding';
                } else if (chunk.phase === 'complete') {
                    uiPhase = 'complete';
                }

                // Call the update callback with current state
                onUpdate({
                    phase: uiPhase,
                    thinking: finalThinking || undefined,
                    response: finalResponse || undefined,
                    isComplex: finalIsComplex,
                    plan: finalPlan,
                });
            }
        );

        // Return final response
        return {
            content: finalResponse || response.response || '',
            thinking: finalThinking || undefined,
            isComplex: finalIsComplex,
            plan: finalPlan,
            model: this.getModelNameFromProvider(provider),
            timestamp: new Date().toISOString(),
        };
    }

    async generateAgenticAction(prompt: string, context: AIContext): Promise<{
        action: string;
        description: string;
        modifications?: any;
    }> {
        const aiResponse = await this.getAIResponse(
            `Based on this prompt: "${prompt}", what action should I take? 
      If an element is selected, suggest specific modifications.
      If no element is selected, suggest new elements to create.
      Respond with a clear action plan.`,
            'gpt-4',
            { ...context, mode: 'agentic' }
        );

        // Parse the AI response to extract action details
        const actionMatch = aiResponse.content.match(/action:\s*(.+)/i);
        const descriptionMatch = aiResponse.content.match(/description:\s*(.+)/i);

        return {
            action: actionMatch ? actionMatch[1].trim() : 'modify_element',
            description: descriptionMatch ? descriptionMatch[1].trim() : aiResponse.content,
            modifications: this.parseModifications(aiResponse.content),
        };
    }

    private parseModifications(content: string): any {
        // Simple parsing logic - in a real implementation, you'd want more sophisticated parsing
        const modifications: any = {};

        if (content.toLowerCase().includes('title')) {
            modifications.title = 'AI Modified Title';
        }
        if (content.toLowerCase().includes('color')) {
            modifications.color = '#2B776E';
        }
        if (content.toLowerCase().includes('content')) {
            modifications.content = 'AI generated content based on your prompt';
        }

        return modifications;
    }
}

export const aiService = new AIService();
export type { AIResponse, AIContext };
