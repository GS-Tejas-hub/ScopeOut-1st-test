import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AIProviderInterface, GenerateOptions } from './ai-provider.interface';

@Injectable()
export class GeminiProvider implements AIProviderInterface {
    private genAI: GoogleGenerativeAI;

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is not configured');
        }
        this.genAI = new GoogleGenerativeAI(apiKey);
    }

    async generate(prompt: string, options?: GenerateOptions): Promise<string> {
        const modelName = options?.model || 'gemini-pro';
        const temperature = options?.temperature ?? 0.7;
        const maxTokens = options?.maxTokens;

        const model = this.genAI.getGenerativeModel({
            model: modelName,
            generationConfig: {
                temperature,
                maxOutputTokens: maxTokens,
            },
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    }

    generateStream(prompt: string, options?: GenerateOptions): Observable<string> {
        const modelName = options?.model || 'gemini-pro';
        const temperature = options?.temperature ?? 0.7;
        const maxTokens = options?.maxTokens;

        return new Observable((subscriber) => {
            const model = this.genAI.getGenerativeModel({
                model: modelName,
                generationConfig: {
                    temperature,
                    maxOutputTokens: maxTokens,
                },
            });

            (async () => {
                try {
                    const result = await model.generateContentStream(prompt);
                    for await (const chunk of result.stream) {
                        const text = chunk.text();
                        if (text) {
                            subscriber.next(text);
                        }
                    }
                    subscriber.complete();
                } catch (error) {
                    subscriber.error(error);
                }
            })();
        });
    }
}

