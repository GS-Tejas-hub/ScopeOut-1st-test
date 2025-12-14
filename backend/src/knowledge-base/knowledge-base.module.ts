// src/knowledge-base/knowledge-base.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { KnowledgeBase, KnowledgeBaseSchema } from './schemas/knowledge-base.schema';
import { KnowledgeBaseService } from './knowledge-base.service';
import { KnowledgeBaseController } from './knowledge-base.controller';
import { FilesService } from '../files/files.service';
import { OpenaiService } from '../openai/openai.service';
import { AuthModule } from 'src/auth/auth.module';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: KnowledgeBase.name, schema: KnowledgeBaseSchema }]),
        forwardRef(() => AuthModule), 
    ],
    controllers: [KnowledgeBaseController],
    providers: [KnowledgeBaseService, FilesService, OpenaiService],
})
export class KnowledgeBaseModule { }