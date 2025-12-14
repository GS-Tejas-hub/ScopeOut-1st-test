// src/knowledge-base/knowledge-base.controller.ts
import {
    Controller,
    Post,
    Get,
    Param,
    Body,
    UseInterceptors,
    HttpException,
    HttpStatus,
    UseGuards,
    UploadedFiles,
    Delete,
} from '@nestjs/common';
import { KnowledgeBaseService } from './knowledge-base.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { Category } from './schemas/knowledge-base.schema';
import { GcsService } from '../gcs.service';

@Controller('knowledge-base')
export class KnowledgeBaseController {
    constructor(
        private readonly kbService: KnowledgeBaseService,
        private readonly gcsService: GcsService,
    ) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    async createKB(@Body() body: { name: string; description: string }) {
        const { name, description } = body;
        return this.kbService.createKnowledgeBase(name, description);
    }

    @Post(':id/category')
    @UseGuards(JwtAuthGuard)
    async changeCategory(@Param('id') id: string, @Body() body: { category: string; }) {
        const { category } = body;
        return this.kbService.changeCategory(id, category);
    }

    @Post(':id/upload')
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FilesInterceptor('files', 10))
    async uploadFiles(
        @Param('id') id: string,
        @UploadedFiles() files: Express.Multer.File[],
        @Body() body: { category: Category, metadata: string } // Accept metadata as a string
    ) {
        if (!files || files.length === 0) {
            throw new HttpException('No files uploaded', HttpStatus.BAD_REQUEST);
        }

        // Parse metadata JSON string to object
        let parsedMetadata = [];
        try {
            parsedMetadata = JSON.parse(body.metadata).files; // Convert string to object
            console.log(parsedMetadata);
        } catch (error) {
            throw new HttpException('Invalid metadata format', HttpStatus.BAD_REQUEST);
        }

        // Upload files to GCS and get URLs
        // Use 1 year expiration for knowledge base files (they're stored long-term)
        const oneYearInMs = 1000 * 60 * 60 * 24 * 365; // 1 year
        const uploadPromises = files.map(async (file, index) => {
            const gcsUrl = await this.gcsService.uploadFile(file, oneYearInMs);
            const filename = this.gcsService.extractFilenameFromUrl(gcsUrl);
            
            return {
                filename: file.originalname,  // Original filename
                name: filename, // GCS filename (used as identifier)
                url: gcsUrl, // GCS signed URL
                size: file.size.toString(), // Convert size to string
                type: file.mimetype,
                tags: parsedMetadata[index]?.tags || [],
                create: parsedMetadata[index]?.create ? new Date(parsedMetadata[index].create) : new Date(),
            };
        });

        const fileMetadata = await Promise.all(uploadPromises);

        return this.kbService.addDocuments(id, fileMetadata, body.category);
    }

    // Query a knowledge base
    @Post(':id/query')
    @UseGuards(JwtAuthGuard)
    async queryKB(@Param('id') id: string, @Body() body: { query: string }) {
        const { query } = body;
        const answer = await this.kbService.queryKnowledgeBase(id, query);
        return { answer };
    }

    // Get details of a knowledge base
    @Get(':id')
    @UseGuards(JwtAuthGuard)
    async getKB(@Param('id') id: string) {
        return this.kbService.getKnowledgeBase(id);
    }

    // Get list of a knowledge base
    @Get()
    @UseGuards(JwtAuthGuard)
    async getKBList() {
        return this.kbService.getKnowledgeBaseList();
    }

    // Delete a document from a knowledge base
    @Delete(':id/document/:filename')
    @UseGuards(JwtAuthGuard)
    async deleteDocument(@Param('id') id: string, @Param('filename') filename: string) {
        return this.kbService.deleteDocument(id, filename);
    }
}