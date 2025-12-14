// mail.module.ts
import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from 'path';

@Module({
    imports: [
        // Use the same configuration as AppModule to ensure consistency
        MailerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const mailHost = configService.get('MAIL_HOST');
                const mailPort = parseInt(configService.get('MAIL_PORT') || '587', 10);
                const mailSecure = configService.get('MAIL_SECURE') === 'true';

                return {
                    transport: {
                        host: mailHost,
                        port: mailPort,
                        secure: mailSecure, // true for 465, false for other ports
                        requireTLS: !mailSecure && mailPort === 587, // Require TLS for port 587
                        auth: {
                            user: configService.get('MAIL_USER'),
                            pass: configService.get('MAIL_PASSWORD'),
                        },
                    },
                    defaults: {
                        from: `"No Reply" <${configService.get('MAIL_FROM')}>`,
                    },
                    template: {
                        dir: join(__dirname, '../templates'),
                        adapter: new HandlebarsAdapter(),
                        options: {
                            strict: true,
                        },
                    },
                };
            },
        }),
    ],
    providers: [MailService],
    exports: [MailService],
})
export class MailModule { }