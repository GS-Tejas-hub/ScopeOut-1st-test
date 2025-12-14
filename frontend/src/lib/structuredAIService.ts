interface StructuredAIResponse {
    content: string;
    model: string;
    timestamp: string;
    structuredResponse?: {
        thinking?: {
            content: string;
            duration?: string;
            completed: boolean;
        };
        planning?: {
            goal: string;
            steps: Array<{
                id: string;
                title: string;
                description: string;
                completed: boolean;
            }>;
            completed: boolean;
        };
        execution?: {
            agent: string;
            task: string;
            approach: string[];
            completed: boolean;
        };
        results?: {
            title: string;
            content: string;
            features: Array<{
                category: string;
                items: string[];
            }>;
            completed: boolean;
        };
        actions?: Array<{
            label: string;
            icon: string;
            action: string;
        }>;
    };
}

interface AIContext {
    selectedElement?: any;
    canvasState?: any;
    mode: 'ask' | 'agentic';
    prompt?: string;
}

class StructuredAIService {
    // API keys are now managed by the backend - no need to store them in frontend

    private buildStructuredSystemPrompt(context?: AIContext): string {
        return `You are an AI assistant for a design and collaboration tool called Scopeout. You help users with design thinking, product development, and canvas-based workflows.

When responding to user queries, you should provide structured responses that include:

1. THINKING PHASE: Analyze the user's request and explain your understanding
2. PLANNING PHASE: Break down the task into clear, actionable steps
3. EXECUTION PHASE: Describe how you would approach the task
4. RESULTS PHASE: Provide the actual solution or output

Current context:
- Mode: ${context?.mode || 'ask'}
- Canvas elements: ${context?.canvasState?.nodes?.length || 0} nodes
- Selected element: ${context?.selectedElement ? `${context.selectedElement.type} - ${context.selectedElement.data?.title || 'Untitled'}` : 'None'}

Always respond with a structured approach that shows your thinking process, planning, and execution steps.`;
    }

    private parseStructuredResponse(content: string, model: string): StructuredAIResponse {
        // This is a simplified parser - in a real implementation, you'd want more sophisticated parsing
        // or use function calling to get structured responses from the AI models

        const thinkingMatch = content.match(/thinking[:\s]*(.+?)(?=planning|$)/is);
        const planningMatch = content.match(/planning[:\s]*(.+?)(?=execution|$)/is);
        const executionMatch = content.match(/execution[:\s]*(.+?)(?=results|$)/is);
        const resultsMatch = content.match(/results[:\s]*(.+?)$/is);

        const structuredResponse: any = {};

        if (thinkingMatch) {
            structuredResponse.thinking = {
                content: thinkingMatch[1].trim(),
                duration: "2 minutes",
                completed: true
            };
        }

        if (planningMatch) {
            const planningContent = planningMatch[1].trim();
            const goalMatch = planningContent.match(/goal[:\s]*(.+?)(?=steps|$)/is);
            const stepsMatch = planningContent.match(/steps?[:\s]*(.+?)$/is);

            structuredResponse.planning = {
                goal: goalMatch ? goalMatch[1].trim() : "Complete the requested task",
                steps: this.parseSteps(stepsMatch ? stepsMatch[1] : planningContent),
                completed: true
            };
        }

        if (executionMatch) {
            const executionContent = executionMatch[1].trim();
            structuredResponse.execution = {
                agent: "Designer",
                task: executionContent.split('\n')[0] || "Execute the planned task",
                approach: executionContent.split('\n').slice(1).filter(line => line.trim()),
                completed: true
            };
        }

        if (resultsMatch) {
            const resultsContent = resultsMatch[1].trim();
            structuredResponse.results = {
                title: "Generated UI Preview",
                content: resultsContent,
                features: this.parseFeatures(resultsContent),
                completed: true
            };
        }

        // Add action buttons
        structuredResponse.actions = [
            { label: "Improve metrics", icon: "lightbulb", action: "improve" },
            { label: "Download report", icon: "download", action: "download" },
            { label: "Generate more ideas", icon: "rocket", action: "generate" }
        ];

        return {
            content,
            model,
            timestamp: new Date().toISOString(),
            structuredResponse: Object.keys(structuredResponse).length > 0 ? structuredResponse : undefined
        };
    }

    private parseSteps(content: string): Array<{ id: string, title: string, description: string, completed: boolean }> {
        const lines = content.split('\n').filter(line => line.trim());
        const steps: Array<{ id: string, title: string, description: string, completed: boolean }> = [];

        lines.forEach((line, index) => {
            const trimmed = line.trim();
            if (trimmed && (trimmed.startsWith('Step') || trimmed.startsWith('-') || trimmed.startsWith('•') || /^\d+\./.test(trimmed))) {
                const cleanLine = trimmed.replace(/^(Step\s*\d+[:\s]*|[-•]\s*|\d+\.\s*)/, '');
                const [title, ...descriptionParts] = cleanLine.split(':');

                steps.push({
                    id: `step-${index}`,
                    title: title.trim(),
                    description: descriptionParts.join(':').trim() || title.trim(),
                    completed: true
                });
            }
        });

        // If no steps found, create default steps
        if (steps.length === 0) {
            steps.push(
                {
                    id: 'step-1',
                    title: 'Analyze the request',
                    description: 'Understand what the user is asking for',
                    completed: true
                },
                {
                    id: 'step-2',
                    title: 'Create solution',
                    description: 'Generate the requested output',
                    completed: true
                },
                {
                    id: 'step-3',
                    title: 'Review and refine',
                    description: 'Ensure quality and completeness',
                    completed: true
                }
            );
        }

        return steps;
    }

    private parseFeatures(content: string): Array<{ category: string, items: string[] }> {
        // Simple feature extraction - in a real implementation, you'd want more sophisticated parsing
        const features: Array<{ category: string, items: string[] }> = [];

        if (content.toLowerCase().includes('ui') || content.toLowerCase().includes('interface')) {
            features.push({
                category: "UI/UX Design",
                items: [
                    "Modern mobile-first responsive design",
                    "Clean, intuitive interface with smooth animations",
                    "Card-based layout with modern shadows and rounded corners"
                ]
            });
        }

        if (content.toLowerCase().includes('functionality') || content.toLowerCase().includes('feature')) {
            features.push({
                category: "Key Features",
                items: [
                    "Interactive elements and user feedback",
                    "Real-time updates and state management",
                    "Seamless navigation between screens"
                ]
            });
        }

        if (content.toLowerCase().includes('responsive') || content.toLowerCase().includes('mobile')) {
            features.push({
                category: "Responsive Design",
                items: [
                    "Mobile-first approach",
                    "Cross-device compatibility",
                    "Touch-friendly interactions"
                ]
            });
        }

        return features;
    }

    /**
     * Uses backend /ai/process endpoint instead of direct API calls
     */
    async askOpenAI(prompt: string, context?: AIContext): Promise<StructuredAIResponse> {
        return this.getStructuredResponseViaBackend(prompt, 'openai', context);
    }

    async askClaude(prompt: string, context?: AIContext): Promise<StructuredAIResponse> {
        return this.getStructuredResponseViaBackend(prompt, 'claude', context);
    }

    async askGemini(prompt: string, context?: AIContext): Promise<StructuredAIResponse> {
        return this.getStructuredResponseViaBackend(prompt, 'gemini', context);
    }

    /**
     * Internal method to get structured AI response via backend
     */
    private async getStructuredResponseViaBackend(
        prompt: string,
        provider: string,
        context?: AIContext
    ): Promise<StructuredAIResponse> {
        try {
            const { processAI, AIProvider } = await import('../api/ai');
            
            // Map provider string to enum
            const providerEnum = provider === 'claude' ? AIProvider.CLAUDE :
                               provider === 'gemini' ? AIProvider.GEMINI :
                               AIProvider.OPENAI;

            // Build the full prompt with system context
            const systemPrompt = this.buildStructuredSystemPrompt(context);
            const fullPrompt = `${systemPrompt}\n\nUser: ${prompt}`;

            // Call backend endpoint
            const response = await processAI({
                provider: providerEnum,
                prompt: fullPrompt,
                context: {
                    selectedElement: context?.selectedElement,
                    canvasState: context?.canvasState,
                    mode: context?.mode,
                },
            });

            // Extract response content
            let content = '';
            if (response.response) {
                content = response.response;
            } else if (response.thinking?.reasoning) {
                content = response.thinking.reasoning;
            } else {
                content = 'No response generated';
            }

            // Map provider to model name
            const modelName = provider === 'claude' ? 'Claude 3' :
                            provider === 'gemini' ? 'Gemini 1.5' :
                            'GPT-4';

            return this.parseStructuredResponse(content, modelName);
        } catch (error: any) {
            console.error(`Structured AI API error (${provider}):`, error);
            throw new Error(`Failed to get structured response from ${provider}: ${error.message || 'Unknown error'}`);
        }
    }

    async getStructuredAIResponse(prompt: string, model: string, context?: AIContext): Promise<StructuredAIResponse> {
        switch (model.toLowerCase()) {
            case 'gpt-4':
                return this.askOpenAI(prompt, context);
            case 'claude-3':
            case 'claude 3':
                return this.askClaude(prompt, context);
            case 'gemini-1.5':
            case 'gemini 1.5':
                return this.askGemini(prompt, context);
            default:
                return this.askOpenAI(prompt, context); // Default to OpenAI
        }
    }

    // Method to generate structured responses for specific use cases
    async generateStructuredResponse(prompt: string, model: string, context?: AIContext): Promise<StructuredAIResponse> {
        // For complex requests, we can generate more detailed structured responses
        const enhancedPrompt = `Please provide a comprehensive response to: "${prompt}"

Break down your response into the following phases:

THINKING: Analyze what the user is asking for and explain your understanding
PLANNING: Create a detailed plan with specific steps to accomplish the task
EXECUTION: Describe your approach and methodology
RESULTS: Provide the actual solution, output, or recommendations

Make sure to be specific and actionable in each phase.`;

        return this.getStructuredAIResponse(enhancedPrompt, model, context);
    }
}

export const structuredAIService = new StructuredAIService();
export type { StructuredAIResponse, AIContext };
