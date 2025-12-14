import { Controller, Get, Put, Body, UseGuards, ValidationPipe, Query, Post, UseInterceptors, UploadedFile, HttpException, HttpStatus } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from '../auth/dto/update-user.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { GcsService } from '../gcs.service';


@Controller('users')
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly gcsService: GcsService,
    ) { }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Query() query) {
        return this.userService.getUserProfile(query.id);
    }

    @UseGuards(JwtAuthGuard)
    @Put('profile')
    updateProfile(
        @Body(ValidationPipe) updateUserDto: UpdateUserDto) {
        return this.userService.updateUserProfile(updateUserDto);
    }

    @UseGuards(JwtAuthGuard)
    @Post('profile/avatar')
    @UseInterceptors(FileInterceptor('avatar'))
    async uploadAvatar(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: { userId: string },
    ) {
        if (!file) {
            throw new HttpException('No file uploaded', HttpStatus.BAD_REQUEST);
        }

        if (!body.userId) {
            throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
        }

        // Validate file type
        const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedMimeTypes.includes(file.mimetype)) {
            throw new HttpException(
                'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.',
                HttpStatus.BAD_REQUEST,
            );
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB in bytes
        if (file.size > maxSize) {
            throw new HttpException(
                'File size exceeds maximum allowed size of 5MB',
                HttpStatus.BAD_REQUEST,
            );
        }

        try {
            // Get the user to check for existing avatar
            const user = await this.userService.getUserProfile(body.userId);
            const oldAvatarUrl = user?.avatar;

            // Determine file extension from original filename or mimetype
            const getExtension = (originalname: string, mimetype: string): string => {
                const ext = originalname.split('.').pop()?.toLowerCase();
                if (ext && ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
                    return ext;
                }
                // Fallback to extension based on mimetype
                const mimeToExt: { [key: string]: string } = {
                    'image/jpeg': 'jpg',
                    'image/jpg': 'jpg',
                    'image/png': 'png',
                    'image/gif': 'gif',
                    'image/webp': 'webp',
                };
                return mimeToExt[mimetype] || 'jpg';
            };

            // Use consistent filename that will overwrite previous avatar
            const extension = getExtension(file.originalname, file.mimetype);
            const filename = `profiles/${body.userId}/avatar.${extension}`;

            // Delete old avatar files from GCS before uploading new one
            const profileDir = `profiles/${body.userId}/`;
            
            // Delete the old avatar if we have its URL
            if (oldAvatarUrl && (oldAvatarUrl.includes('storage.googleapis.com') || oldAvatarUrl.includes('googleapis.com'))) {
                try {
                    const oldFilename = this.gcsService.extractFilenameFromUrl(oldAvatarUrl);
                    // Only delete if it's a profile image (starts with profiles/)
                    if (oldFilename && oldFilename.startsWith('profiles/')) {
                        await this.gcsService.deleteFile(oldFilename);
                    }
                } catch (error) {
                    // Log error but continue - will try to delete other possible avatar files
                    console.warn('Failed to delete old avatar file:', error.message);
                }
            }

            // Also try to delete any existing avatar file with the new extension (in case user changed file type)
            // This ensures we don't have multiple avatar files for the same user
            try {
                const possibleExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
                for (const ext of possibleExtensions) {
                    const possibleAvatarFile = `${profileDir}avatar.${ext}`;
                    try {
                        const exists = await this.gcsService.fileExists(possibleAvatarFile);
                        if (exists) {
                            await this.gcsService.deleteFile(possibleAvatarFile);
                        }
                    } catch (error) {
                        // Ignore errors for files that don't exist
                    }
                }
            } catch (error) {
                // Log but don't fail - new upload will proceed
                console.warn('Failed to clean up old avatar files:', error.message);
            }

            // Upload to GCS with consistent filename (will overwrite if same path)
            // Use 1 year expiration for profile images
            const oneYearInMs = 1000 * 60 * 60 * 24 * 365; // 1 year
            const gcsUrl = await this.gcsService.uploadFileWithName(file, filename, oneYearInMs);

            // Update user profile with new avatar URL
            const updateDto: UpdateUserDto = {
                userId: body.userId,
                avatar: gcsUrl,
            };

            // Update user profile
            const updatedUser = await this.userService.updateUserProfile(updateDto);

            return updatedUser;
        } catch (error) {
            throw new HttpException(
                `Failed to upload avatar: ${error.message}`,
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}