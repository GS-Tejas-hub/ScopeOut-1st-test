import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Storage } from '@google-cloud/storage';
import { v4 as uuid } from 'uuid';

@Injectable()
export class GcsService implements OnModuleInit {
    private storage: Storage;
    private bucketName: string;

    constructor(private readonly configService: ConfigService) { }

    onModuleInit() {
        // Initialize GCS Storage with proper credential handling
        const gcpCredentials = this.configService.get<string>('GCP_CREDENTIALS');
        const projectId = this.configService.get<string>('GCP_PROJECT_ID');
        this.bucketName = this.configService.get<string>('GCS_BUCKET');

        // Build storage configuration
        const storageConfig: any = {};

        if (projectId) {
            storageConfig.projectId = projectId;
        }

        // Parse credentials only if they exist and are not empty
        if (gcpCredentials && gcpCredentials.trim() !== '') {
            try {
                storageConfig.credentials = JSON.parse(gcpCredentials);
            } catch (error) {
                console.warn('Failed to parse GCP_CREDENTIALS as JSON. Will attempt to use default credentials.', error);
            }
        } else {
            // If no credentials provided, Storage will use default credentials
            // (e.g., from GOOGLE_APPLICATION_CREDENTIALS env var or metadata server)
            console.log('GCP_CREDENTIALS not provided. Using default credentials (GOOGLE_APPLICATION_CREDENTIALS or metadata server).');
        }

        this.storage = new Storage(storageConfig);

        if (!this.bucketName) {
            console.warn('GCS_BUCKET environment variable is not set. GCS operations may fail.');
        }
    }

    private getBucket() {
        if (!this.bucketName) {
            throw new Error('GCS_BUCKET environment variable is not configured');
        }
        return this.storage.bucket(this.bucketName);
    }

    /**
     * Upload a file to GCS bucket
     * @param file - Multer file object
     * @param expiresIn - Expiration time in milliseconds (default: 1 hour)
     * @returns Signed URL or public URL of the uploaded file
     */
    async uploadFile(file: Express.Multer.File, expiresIn: number = 1000 * 60 * 60): Promise<string> {
        const filename = `${uuid()}-${file.originalname}`;
        const blob = this.getBucket().file(filename);

        await blob.save(file.buffer, {
            metadata: {
                contentType: file.mimetype,
            },
        });

        // Try to generate signed URL first (more secure)
        try {
            const [url] = await blob.getSignedUrl({
                action: 'read',
                expires: Date.now() + expiresIn,
            });
            return url;
        } catch (error) {
            // If signed URL generation fails (e.g., missing iam.serviceAccounts.signBlob permission),
            // fall back to making the file public
            console.warn('Failed to generate signed URL, falling back to public URL:', error.message);
            try {
                await blob.makePublic();
                return this.getPublicUrl(filename);
            } catch (publicError) {
                // If making public also fails, throw the original signed URL error
                throw new Error(`Failed to generate signed URL: ${error.message}. Also failed to make file public: ${publicError.message}`);
            }
        }
    }

    /**
     * Upload a file with a custom filename
     * @param file - Multer file object
     * @param filename - Custom filename to use
     * @param expiresIn - Expiration time in milliseconds (default: 1 hour)
     * @returns Signed URL or public URL of the uploaded file
     */
    async uploadFileWithName(file: Express.Multer.File, filename: string, expiresIn: number = 1000 * 60 * 60): Promise<string> {
        const blob = this.getBucket().file(filename);

        await blob.save(file.buffer, {
            metadata: {
                contentType: file.mimetype,
            },
        });

        // Try to generate signed URL first (more secure)
        try {
            const [url] = await blob.getSignedUrl({
                action: 'read',
                expires: Date.now() + expiresIn,
            });
            return url;
        } catch (error) {
            // If signed URL generation fails (e.g., missing iam.serviceAccounts.signBlob permission),
            // fall back to making the file public
            console.warn('Failed to generate signed URL, falling back to public URL:', error.message);
            try {
                await blob.makePublic();
                return this.getPublicUrl(filename);
            } catch (publicError) {
                // If making public also fails, throw the original signed URL error
                throw new Error(`Failed to generate signed URL: ${error.message}. Also failed to make file public: ${publicError.message}`);
            }
        }
    }

    /**
     * Get signed URL for a file in GCS
     * @param filename - Name of the file in bucket
     * @param expiresIn - Expiration time in milliseconds (default: 1 hour)
     * @returns Signed URL
     */
    async getSignedUrl(filename: string, expiresIn: number = 1000 * 60 * 60): Promise<string> {
        const blob = this.getBucket().file(filename);
        const [url] = await blob.getSignedUrl({
            action: 'read',
            expires: Date.now() + expiresIn,
        });
        return url;
    }

    /**
     * Get public URL for a file in GCS (deprecated - use getSignedUrl instead)
     * @param filename - Name of the file in bucket
     * @returns Public URL
     * @deprecated Use getSignedUrl() for better security
     */
    getPublicUrl(filename: string): string {
        return `https://storage.googleapis.com/${this.bucketName}/${filename}`;
    }

    /**
     * Download a file from GCS and return as buffer
     * @param filename - Name of the file in bucket
     * @returns File buffer
     */
    async downloadFile(filename: string): Promise<Buffer> {
        const blob = this.getBucket().file(filename);
        const [buffer] = await blob.download();
        return buffer;
    }

    /**
     * Get file metadata
     * @param filename - Name of the file in bucket
     * @returns File metadata
     */
    async getFileMetadata(filename: string) {
        const blob = this.getBucket().file(filename);
        const [metadata] = await blob.getMetadata();
        return metadata;
    }

    /**
     * Delete a file from GCS bucket
     * @param filename - Name of the file in bucket
     */
    async deleteFile(filename: string): Promise<void> {
        const blob = this.getBucket().file(filename);
        await blob.delete();
    }

    /**
     * Extract filename from GCS URL (works with both public and signed URLs)
     * @param url - GCS URL (public or signed)
     * @returns Filename
     */
    extractFilenameFromUrl(url: string): string {
        try {
            // Handle signed URLs - they have query parameters
            const urlObj = new URL(url);
            const pathname = urlObj.pathname;
            // Remove leading slash and bucket name
            const parts = pathname.split('/').filter(Boolean);
            // First part is bucket name, rest is the file path
            return parts.slice(1).join('/');
        } catch (error) {
            // Fallback to old method for simple URLs
            const parts = url.split('/');
            return parts[parts.length - 1].split('?')[0]; // Remove query params if present
        }
    }

    /**
     * Check if a file exists in GCS bucket
     * @param filename - Name of the file in bucket
     * @returns Boolean indicating if file exists
     */
    async fileExists(filename: string): Promise<boolean> {
        const blob = this.getBucket().file(filename);
        const [exists] = await blob.exists();
        return exists;
    }
}
