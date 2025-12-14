import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import { Configuration, OpenAIApi } from 'openai';
import { AIProviderInterface, GenerateOptions } from './ai-provider.interface';

@Injectable()
export class OpenAIProvider implements AIProviderInterface {
    private client: OpenAIApi;

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('OPENAI_API_KEY');
        if (!apiKey) {
            throw new Error('OPENAI_API_KEY is not configured');
        }
        const configuration = new Configuration({
            apiKey,
            basePath: 'https://api.openai.com/v1',
        });
        this.client = new OpenAIApi(configuration);
    }

    async generate(prompt: string, options?: GenerateOptions): Promise<string> {
        try {
            const model = options?.model || 'gpt-4o-mini';
            const temperature = options?.temperature ?? 0.7;
            const maxTokens = options?.maxTokens;

            console.log('[OpenAIProvider] Calling createChatCompletion with model:', model, 'maxTokens:', maxTokens);
            
            const response = await this.client.createChatCompletion({
                model,
                messages: [{ role: 'user', content: prompt }],
                temperature,
                max_tokens: maxTokens,
            });

            const content = response.data.choices[0]?.message?.content || '';
            console.log('[OpenAIProvider] Response received, content length:', content.length);
            
            if (!content) {
                console.warn('[OpenAIProvider] Empty response from OpenAI');
            }

            return content;
        } catch (error) {
            console.error('[OpenAIProvider] Error in generate:', error);
            if (error.response) {
                console.error('[OpenAIProvider] OpenAI API error response:', error.response.status, error.response.data);
                throw new Error(`OpenAI API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
            }
            throw new Error(`OpenAI generate failed: ${error.message}`);
        }
    }

    generateStream(prompt: string, options?: GenerateOptions): Observable<string> {
        const model = options?.model || 'gpt-4o-mini';
        const temperature = options?.temperature ?? 0.7;
        const maxTokens = options?.maxTokens;

        return new Observable((subscriber) => {
            (async () => {
                try {
                    const response = await this.client.createChatCompletion(
                        {
                            model,
                            messages: [{ role: 'user', content: prompt }],
                            temperature,
                            max_tokens: maxTokens,
                            stream: true,
                        },
                        { responseType: 'stream' },
                    );

                    const stream = response.data as any;
                    let buffer = '';

                    stream.on('data', (chunk: Buffer) => {
                        buffer += chunk.toString();
                        const lines = buffer.split('\n');
                        buffer = lines.pop() || '';

                        for (const line of lines) {
                            if (line.trim() === '') continue;
                            if (line.startsWith('data: ')) {
                                const data = line.slice(6);
                                if (data === '[DONE]') {
                                    subscriber.complete();
                                    return;
                                }
                                try {
                                    const parsed = JSON.parse(data);
                                    const content = parsed.choices[0]?.delta?.content || '';
                                    if (content) {
                                        subscriber.next(content);
                                    }
                                } catch (e) {
                                    // Ignore parse errors
                                }
                            }
                        }
                    });

                    stream.on('end', () => {
                        subscriber.complete();
                    });

                    stream.on('error', (error: Error) => {
                        subscriber.error(error);
                    });
                } catch (error) {
                    subscriber.error(error);
                }
            })();
        });
    }
}

