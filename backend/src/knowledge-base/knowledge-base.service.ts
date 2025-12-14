// src/knowledge-base/knowledge-base.service.ts
import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Category, DocumentInfo, KnowledgeBase, KnowledgeBaseDocument } from './schemas/knowledge-base.schema';
import { Model } from 'mongoose';
import { FilesService } from '../files/files.service';
import { OpenaiService } from '../openai/openai.service';
import { GcsService } from '../gcs.service';


@Injectable()
export class KnowledgeBaseService {
    constructor(
        @InjectModel(KnowledgeBase.name) private kbModel: Model<KnowledgeBaseDocument>,
        private readonly filesService: FilesService,
        private readonly openaiService: OpenaiService,
        private readonly gcsService: GcsService,
    ) { }

    async createKnowledgeBase(name: string, description: string): Promise<KnowledgeBase> {
        const createdKB = new this.kbModel({ name, description });
        return createdKB.save();
    }

    async changeCategory(kbId: string, category: string): Promise<KnowledgeBase> {
        return this.kbModel.findByIdAndUpdate(kbId, { category: category }, { new: true });
    }

    async getKnowledgeBase(id: string): Promise<KnowledgeBase> {
        const kb = await this.kbModel.findById(id);
        if (!kb) {
            throw new NotFoundException('Knowledge base not found');
        }
        return kb;
    }

    // Add document: extract text and add it to KB documents
    async addDocuments(
        kbId: string,
        files: DocumentInfo[], // Ensure this matches the correct type
        category: Category
    ): Promise<KnowledgeBase> {
        const kb = await this.kbModel.findById(kbId);
        if (!kb) throw new NotFoundException('Knowledge base not found');

        // Append new files to existing ones
        kb.documents.push(...files);

        // Update category
        kb.category = category;

        return kb.save();
    }

    // Query the knowledge base using the extracted text and OpenAI
    async queryKnowledgeBase(kbId: string, query: string): Promise<string> {
        const kb = await this.getKnowledgeBase(kbId);

        let extractedTexts: string[] = [];

        for (const doc of kb.documents) {
            // Use GCS URL if available, otherwise fallback to name for backward compatibility
            const filePathOrUrl = doc.url || (doc.name ? `./uploads/${doc.name}` : null);

            if (!filePathOrUrl) {
                console.warn(`Document ${doc.filename} has no URL or name, skipping`);
                continue;
            }

            try {
                if (doc.type?.includes('pdf')) {
                    extractedTexts.push(await this.filesService.extractTextFromPDF(filePathOrUrl));
                } else if (doc.type?.includes('csv')) {
                    extractedTexts.push(await this.filesService.extractTextFromCSV(filePathOrUrl));
                } else if (doc.type?.includes('docx') || doc.type?.includes('doc')) {
                    extractedTexts.push(await this.filesService.extractTextFromWord(filePathOrUrl));
                } else if (doc.type?.includes('image') || doc.type?.includes('png') || doc.type?.includes('jpeg') || doc.type?.includes('jpg')) {
                    extractedTexts.push(await this.filesService.extractTextFromImage(filePathOrUrl));
                }
            } catch (error) {
                console.error(`Error processing document ${doc.filename}:`, error);
                // Continue with other documents even if one fails
            }
        }

        const kbContent = extractedTexts.join('\n');
        return this.openaiService.getAnswer(query, kbContent);
    }

    async getKnowledgeBaseList(): Promise<any> {
        const kb = await this.kbModel.find();
        if (!kb) {
            throw new NotFoundException('Knowledge base not found');
        }
        return kb;
    }

    async deleteDocument(id: string, filename: string): Promise<any> {
        const kb = await this.kbModel.findById(id);
        if (!kb) {
            throw new HttpException('Knowledge Base not found', HttpStatus.NOT_FOUND);
        }

        // Find the document to delete (to get GCS filename for deletion)
        const docToDelete = kb.documents.find(doc => doc.filename === filename);
        
        // Filter out the document to be deleted
        kb.documents = kb.documents.filter(doc => doc.filename !== filename);

        // Delete file from GCS if URL exists
        if (docToDelete?.url) {
            try {
                const gcsFilename = this.gcsService.extractFilenameFromUrl(docToDelete.url);
                await this.gcsService.deleteFile(gcsFilename);
            } catch (error) {
                console.error(`Error deleting file from GCS: ${filename}`, error);
                // Continue even if GCS deletion fails
            }
        }

        // Save the updated KB
        await kb.save();

        return { message: 'Document deleted successfully' };
    }
}