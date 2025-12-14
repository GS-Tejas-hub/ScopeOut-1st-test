import { Injectable } from '@nestjs/common';
import { AIProviderInterface } from './providers/ai-provider.interface';
import {
    getGeneralPrompt,
    getThinkerPrompt,
    getPlannerPrompt,
    getDesignerPrompt,
    getUIGeneratorPrompt,
    getHtmlCssGeneratorPrompt,
    getRequirementGathererPrompt,
    getReactUIGeneratorPrompt,
    getPersonaPrompt,
} from './prompts';
import {
    ThinkingResult,
    PlanningResult,
    DesignResult,
    HtmlCssResult,
    RequirementResult,
    ReactUIResult,
    PersonaResult,
} from './dto/process-ai.dto';

@Injectable()
export class AiPipeline {
    async think(
        prompt: string,
        context: any,
        provider: AIProviderInterface,
        attachmentContent?: string,
        attachments?: Array<{ name: string; type: string }>,
    ): Promise<ThinkingResult> {
        const promptText = getThinkerPrompt({ 
            prompt, 
            context, 
            attachmentContent,
            attachments,
        });
        const response = await provider.generate(promptText, {
            temperature: 0.5,
            maxTokens: 500,
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (error) {
            console.error('Error parsing thinking result:', error);
        }

        // Fallback if JSON parsing fails
        return {
            intent: 'general',
            reasoning: response,
            nextStep: 'execute',
        };
    }

    async plan(
        prompt: string,
        thinking: ThinkingResult,
        context: any,
        provider: AIProviderInterface,
        attachmentContent?: string,
        attachments?: Array<{ name: string; type: string }>,
    ): Promise<PlanningResult> {
        const promptText = getPlannerPrompt({
            prompt,
            thinking,
            context,
            attachmentContent,
            attachments,
        });
        const response = await provider.generate(promptText, {
            temperature: 0.7,
            maxTokens: 2000,
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (error) {
            console.error('Error parsing planning result:', error);
        }

        // Fallback if JSON parsing fails
        return {
            plan: [
                {
                    step: 1,
                    title: 'Execute Plan',
                    desc: response.substring(0, 200),
                },
            ],
        };
    }

    async executeDesign(
        prompt: string,
        thinking: ThinkingResult,
        plan: PlanningResult,
        context: any,
        provider: AIProviderInterface,
    ): Promise<DesignResult> {
        // Use the enhanced UI generator for more detailed design specifications
        const promptText = getUIGeneratorPrompt({
            prompt,
            thinking,
            plan,
            context,
        });
        const response = await provider.generate(promptText, {
            temperature: 0.8,
            maxTokens: 4000,
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);

                // Transform the enhanced UI generator response to match DesignResult structure
                return {
                    design_summary: parsed.design_summary || 'Design specification',
                    ui_elements: parsed.ui_elements?.map((el: any) => ({
                        name: el.name || 'Element',
                        type: el.type || 'element',
                        description: el.description || 'UI element',
                        placement: el.placement || 'page',
                        styling: el.styling || 'default styling'
                    })) || [],
                    colorScheme: {
                        primary: parsed.colorScheme?.primary || '#007bff',
                        secondary: parsed.colorScheme?.secondary || '#6c757d',
                        accent: parsed.colorScheme?.accent || '#28a745',
                        background: parsed.colorScheme?.background || '#ffffff',
                        text: parsed.colorScheme?.text || '#000000',
                        description: parsed.colorScheme?.description || 'Color scheme'
                    },
                    layout: {
                        type: parsed.layout?.type || 'flexbox',
                        structure: parsed.layout?.structure || 'Layout structure',
                        responsive: parsed.layout?.responsive?.mobile || 'Responsive design'
                    },
                    components: parsed.components?.map((comp: any) => ({
                        name: comp.name || 'Component',
                        description: comp.description || 'Component description',
                        props: comp.props || [],
                        usage: comp.usage || 'Usage instructions'
                    })) || [],
                    interactions: parsed.interactions?.map((int: any) => ({
                        element: int.element || 'Element',
                        action: int.action || 'click',
                        result: int.result || 'Action result',
                        animation: int.animation || 'smooth transition'
                    })) || [],
                    accessibility: parsed.accessibility || ['Ensure proper contrast ratios'],
                    implementation_notes: parsed.implementation_notes || 'Implementation suggestions',
                    preview_text: parsed.preview_text || response.substring(0, 500)
                };
            }
        } catch (error) {
            console.error('Error parsing design result:', error);
        }

        // Fallback if JSON parsing fails
        return {
            design_summary: response.substring(0, 500),
            ui_elements: [],
            colorScheme: {
                primary: '#007bff',
                secondary: '#6c757d',
                accent: '#28a745',
                background: '#ffffff',
                text: '#000000',
                description: 'Default fallback colors'
            },
            layout: {
                type: 'flexbox',
                structure: 'Basic layout structure',
                responsive: 'Mobile-first approach'
            },
            components: [],
            interactions: [],
            accessibility: ['Ensure proper contrast ratios', 'Include keyboard navigation'],
            implementation_notes: 'Basic implementation suggestions',
            preview_text: response,
        };
    }

    async executeHtmlCss(
        prompt: string,
        thinking: ThinkingResult,
        plan: PlanningResult,
        context: any,
        provider: AIProviderInterface,
    ): Promise<HtmlCssResult> {
        const promptText = getHtmlCssGeneratorPrompt({
            prompt,
            thinking,
            plan,
            context,
        });
        const response = await provider.generate(promptText, {
            temperature: 0.7,
            maxTokens: 4000,
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (error) {
            console.error('Error parsing HTML/CSS result:', error);
        }

        // Fallback if JSON parsing fails
        return {
            html: '<!DOCTYPE html>\n<html>\n<head><title>Design</title></head>\n<body><h1>Design</h1></body>\n</html>',
            css: 'body { font-family: Arial, sans-serif; margin: 20px; }',
            description: 'Basic HTML/CSS fallback',
            features: ['Basic structure'],
            responsive: 'Basic responsive design',
            browser_support: 'Modern browsers',
            dependencies: [],
            customization_notes: 'Customize as needed',
            implementation_steps: ['Copy HTML and CSS code', 'Save as .html file', 'Open in browser']
        };
    }

    async executePersona(
        prompt: string,
        thinking: ThinkingResult,
        plan: PlanningResult,
        context: any,
        provider: AIProviderInterface,
        attachmentContent?: string,
        attachments?: Array<{ name: string; type: string }>,
    ): Promise<PersonaResult> {
        const promptText = getPersonaPrompt({
            prompt,
            thinking,
            plan,
            context,
            attachmentContent,
            attachments,
        });
        const response = await provider.generate(promptText, {
            temperature: 0.8,
            maxTokens: 2000,
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (error) {
            console.error('Error parsing persona result:', error);
        }

        // Fallback if JSON parsing fails
        return {
            name: 'Unknown',
            role: 'User',
            traits: [],
            goals: [],
            background: response.substring(0, 500),
        };
    }

    async gatherRequirements(
        prompt: string,
        conversationHistory: Array<{ role: 'user' | 'assistant', content: string }>,
        context: any,
        provider: AIProviderInterface,
        attachmentContent?: string,
        attachments?: Array<{ name: string; type: string }>,
    ): Promise<RequirementResult> {
        const promptText = getRequirementGathererPrompt({
            prompt,
            conversationHistory,
            context,
            attachmentContent,
            attachments,
        });
        const response = await provider.generate(promptText, {
            temperature: 0.7,
            maxTokens: 2000,
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (error) {
            console.error('Error parsing requirement result:', error);
        }

        // Fallback if JSON parsing fails
        return {
            type: 'question',
            questions: [
                {
                    question: 'What type of application would you like to build?',
                    category: 'app_type',
                    importance: 'critical',
                    context: 'Understanding the app type helps create the right UI'
                }
            ],
            gathered_requirements: {},
            message: 'I need to understand your requirements better to build the perfect UI.'
        };
    }

    async generateReactUI(
        prompt: string,
        requirements: any,
        thinking: ThinkingResult,
        plan: PlanningResult,
        context: any,
        provider: AIProviderInterface,
    ): Promise<ReactUIResult> {
        const promptText = getReactUIGeneratorPrompt({
            prompt,
            requirements,
            thinking,
            plan,
            context,
        });
        const response = await provider.generate(promptText, {
            temperature: 0.7,
            maxTokens: 6000,
        });

        try {
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
        } catch (error) {
            console.error('Error parsing React UI result:', error);
        }

        // Fallback if JSON parsing fails
        return {
            app_name: 'App',
            description: 'React application',
            tech_stack: ['React', 'Material-UI'],
            components: [],
            main_app: {
                file: 'App.tsx',
                code: 'import React from "react";\n\nexport default function App() {\n  return <div>App</div>;\n}',
                dependencies: ['react']
            },
            package_json: {
                dependencies: { 'react': '^18.0.0' }
            },
            features: ['Basic structure'],
            installation_steps: ['npm install'],
            customization_notes: 'Customize as needed'
        };
    }

    async generateGeneral(
        prompt: string,
        context: any,
        provider: AIProviderInterface,
        attachmentContent?: string,
        attachments?: Array<{ name: string; type: string }>,
    ): Promise<string> {
        const promptText = getGeneralPrompt({ 
            prompt, 
            context,
            attachmentContent,
            attachments,
        });
        return await provider.generate(promptText, {
            temperature: 0.7,
            maxTokens: 2000,
        });
    }
}

