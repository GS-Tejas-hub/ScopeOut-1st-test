import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { KnowledgeBaseModule } from './knowledge-base/knowledge-base.module';
import { ProjectModule } from './projects/projects.module';
import { AiModule } from './ai/ai.module';
import { GcsModule } from './gcs.module';
import { MulterModule } from '@nestjs/platform-express';
import * as multer from 'multer';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get('MONGO_URI'),
      }),
    }),
    MulterModule.register({
      storage: multer.memoryStorage(),
    }),
    GcsModule,
    AuthModule,
    UserModule,
    KnowledgeBaseModule,
    ProjectModule,
    AiModule,
  ]
})
export class AppModule { }