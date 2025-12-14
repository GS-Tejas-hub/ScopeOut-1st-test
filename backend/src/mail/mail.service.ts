import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
    constructor(private mailerService: MailerService) { }

    async sendVerificationEmail(email: string, token: string): Promise<void> {
        const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

        await this.mailerService.sendMail({
            to: email,
            subject: 'Email Verification',
            template: 'verification',
            context: {
                verificationUrl,
            },
        });
    }

    async sendPasswordReset(email: string, token: string): Promise<void> {
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

        await this.mailerService.sendMail({
            to: email,
            subject: 'Reset Your Password',
            template: 'password-reset',
            context: {
                resetUrl,
            },
        });
    }
}