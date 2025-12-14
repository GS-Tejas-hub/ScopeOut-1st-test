import {
    Controller,
    Post,
    Body,
    Res,
    HttpException,
    HttpStatus,
    ValidationPipe,
    UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { AiService } from './ai.service';
import { ProcessAiDto, AIProvider, ExecuteAiDto } from './dto/process-ai.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('ai')
export class AiController {
    constructor(private readonly aiService: AiService) { }

    @Post('process')
    @UseGuards(JwtAuthGuard)
    async processPrompt(
        @Body(ValidationPipe) dto: ProcessAiDto,
        @Res() res: Response,
    ) {
        // Set up Server-Sent Events headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for nginx
        console.log('dto', dto);
        try {
            const stream = this.aiService.processPromptStream(
                dto.provider,
                dto.prompt,
                dto.context,
                dto.conversation_history,
                dto.attachments,
            );

            stream.subscribe({
                next: (data) => {
                    // Send SSE formatted data
                    res.write(`data: ${JSON.stringify(data)}\n\n`);
                },
                complete: () => {
                    res.write('data: [DONE]\n\n');
                    res.end();
                },
                error: (error) => {
                    console.error('Stream error:', error);
                    res.write(
                        `data: ${JSON.stringify({ error: error.message })}\n\n`,
                    );
                    res.write('data: [DONE]\n\n');
                    res.end();
                },
            });
        } catch (error) {
            throw new HttpException(
                `Failed to process prompt: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    @Post('execute')
    @UseGuards(JwtAuthGuard)
    async execute(
        @Body(ValidationPipe) dto: ExecuteAiDto,
        @Res() res: Response,
    ) {
        // Set up Server-Sent Events headers for streaming
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for nginx

        console.log('[AiController] /execute endpoint called with:', { provider: dto.provider, promptLength: dto.prompt?.length });
        try {
            const stream = this.aiService.executePromptStream(dto.provider, dto.prompt);

            stream.subscribe({
                next: (data) => {
                    // Send SSE formatted data
                    res.write(`data: ${JSON.stringify(data)}\n\n`);
                },
                complete: () => {
                    res.write('data: [DONE]\n\n');
                    res.end();
                },
                error: (error) => {
                    console.error('[AiController] /execute stream error:', error);
                    res.write(
                        `data: ${JSON.stringify({ error: error.message })}\n\n`,
                    );
                    res.write('data: [DONE]\n\n');
                    res.end();
                },
            });
        } catch (error) {
            console.error('[AiController] /execute error:', error);
            throw new HttpException(
                `Failed to execute prompt: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    @Post('run-design')
    @UseGuards(JwtAuthGuard)
    async runDesign(
        @Body(ValidationPipe) dto: {
            provider: AIProvider;
            originalPrompt: string;
            plan?: {
                summary?: string;
                steps?: Array<{ step: number; title: string; description: string }>;
            };
            conversationHistory?: Array<{ role: 'user' | 'assistant', content: string }>;
        },
        @Res() res: Response,
    ) {
        // Set up Server-Sent Events headers for streaming
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');

        console.log('[AiController] /run-design endpoint called');

        try {
            const stream = this.aiService.runDesignAgent(
                dto.provider,
                dto.originalPrompt,
                dto.plan,
                dto.conversationHistory,
            );

            stream.subscribe({
                next: (data) => {
                    res.write(`data: ${JSON.stringify(data)}\n\n`);
                },
                complete: () => {
                    res.write('data: [DONE]\n\n');
                    res.end();
                },
                error: (error) => {
                    console.error('[AiController] /run-design stream error:', error);
                    res.write(
                        `data: ${JSON.stringify({ error: error.message })}\n\n`,
                    );
                    res.write('data: [DONE]\n\n');
                    res.end();
                },
            });
        } catch (error) {
            console.error('[AiController] /run-design error:', error);
            throw new HttpException(
                `Failed to run design: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}

