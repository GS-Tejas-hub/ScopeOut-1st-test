import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AiClassifier } from './ai.classifier';
import { AiPipeline } from './ai.pipeline';
import { OpenAIProvider } from './providers/openai.provider';
import { ClaudeProvider } from './providers/claude.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { FilesService } from '../files/files.service';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [AuthModule],
    controllers: [AiController],
    providers: [
        AiService,
        AiClassifier,
        AiPipeline,
        OpenAIProvider,
        ClaudeProvider,
        GeminiProvider,
        FilesService,
    ],
    exports: [AiService],
})
export class AiModule { }

