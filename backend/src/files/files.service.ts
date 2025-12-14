// src/files/files.service.ts
import { Injectable } from '@nestjs/common';
import { GcsService } from '../gcs.service';
import * as pdfParse from 'pdf-parse';
import * as csvParser from 'csv-parser';
import * as Tesseract from 'tesseract.js';
import * as mammoth from 'mammoth';
import { Readable } from 'stream';

@Injectable()
export class FilesService {
    constructor(private readonly gcsService: GcsService) {}

    /**
     * Get file buffer from GCS URL or local path
     */
    private async getFileBuffer(filePathOrUrl: string): Promise<Buffer> {
        // Check if it's a GCS URL
        if (filePathOrUrl.startsWith('http://') || filePathOrUrl.startsWith('https://')) {
            const filename = this.gcsService.extractFilenameFromUrl(filePathOrUrl);
            return await this.gcsService.downloadFile(filename);
        } else {
            // Fallback for local files (for backward compatibility)
            const fs = await import('fs');
            return fs.readFileSync(filePathOrUrl);
        }
    }

    async extractTextFromPDF(filePathOrUrl: string): Promise<string> {
        const dataBuffer = await this.getFileBuffer(filePathOrUrl);
        const data = await pdfParse(dataBuffer);
        return data.text;
    }

    async extractTextFromCSV(filePathOrUrl: string): Promise<string> {
        const buffer = await this.getFileBuffer(filePathOrUrl);
        return new Promise((resolve, reject) => {
            const results: string[] = [];
            const stream = Readable.from(buffer);
            stream
                .pipe(csvParser())
                .on('data', (data) => results.push(JSON.stringify(data))) // Convert rows to JSON string
                .on('end', () => resolve(results.join('\n')))
                .on('error', (err) => reject(err));
        });
    }

    async extractTextFromImage(filePathOrUrl: string): Promise<string> {
        const buffer = await this.getFileBuffer(filePathOrUrl);
        const { data } = await Tesseract.recognize(buffer, 'eng');
        return data.text;
    }

    async extractTextFromWord(filePathOrUrl: string): Promise<string> {
        const buffer = await this.getFileBuffer(filePathOrUrl);
        const data = await mammoth.extractRawText({ buffer });
        return data.value;
    }
}