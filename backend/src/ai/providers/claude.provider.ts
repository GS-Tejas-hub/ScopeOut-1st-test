import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable } from 'rxjs';
import Anthropic from '@anthropic-ai/sdk';
import { AIProviderInterface, GenerateOptions } from './ai-provider.interface';

@Injectable()
export class ClaudeProvider implements AIProviderInterface {
    private client: Anthropic;

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('ANTHROPIC_API_KEY');
        if (!apiKey) {
            throw new Error('ANTHROPIC_API_KEY is not configured');
        }
        this.client = new Anthropic({
            apiKey
        });
    }

    async generate(prompt: string, options?: GenerateOptions): Promise<string> {
        const model = options?.model || 'claude-3-haiku-20240307';
        const temperature = options?.temperature ?? 0.7;
        const maxTokens = options?.maxTokens || 4096;

        const response = await this.client.messages.create({
            model,
            max_tokens: maxTokens,
            temperature,
            messages: [{ role: 'user', content: prompt }],
        }, {
            headers: {
                'anthropic-version': '2023-06-01'
            }
        });

        const textContent = response.content.find(
            (item) => item.type === 'text',
        ) as Anthropic.TextBlock;
        return textContent?.text || '';
    }

    generateStream(prompt: string, options?: GenerateOptions): Observable<string> {
        const model = options?.model || 'claude-3-haiku-20240307';
        const temperature = options?.temperature ?? 0.7;
        const maxTokens = options?.maxTokens || 4096;

        return new Observable((subscriber) => {
            (async () => {
                try {
                    const stream = await this.client.messages.stream({
                        model,
                        max_tokens: maxTokens,
                        temperature,
                        messages: [{ role: 'user', content: prompt }],
                    }, {
                        headers: {
                            'anthropic-version': '2023-06-01'
                        }
                    });

                    for await (const chunk of stream) {
                        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
                            subscriber.next(chunk.delta.text);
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

