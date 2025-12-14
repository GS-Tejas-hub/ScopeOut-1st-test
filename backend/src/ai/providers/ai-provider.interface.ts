import { Observable } from 'rxjs';

export interface AIProviderInterface {
    generate(prompt: string, options?: GenerateOptions): Promise<string>;
    generateStream(prompt: string, options?: GenerateOptions): Observable<string>;
}

export interface GenerateOptions {
    temperature?: number;
    maxTokens?: number;
    model?: string;
}

