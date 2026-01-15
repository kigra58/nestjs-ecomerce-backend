import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
    private transporter;

    constructor(private configService: ConfigService) {
        this.transporter = nodemailer.createTransport({
            host: this.configService.get<string>('MAIL_HOST'),
            port: this.configService.get<number>('MAIL_PORT'),
            secure: false, // true for 465, false for other ports
            auth: {
                user: this.configService.get<string>('MAIL_USER'),
                pass: this.configService.get<string>('MAIL_PASS'),
            },
            tls: {
                rejectUnauthorized: false
            }
        });
    }

    async sendVerificationEmail(email: string, token: string) {
        const url = `${this.configService.get<string>('APP_URL')}/api/auth/verify-email?token=${token}`;
        await this.transporter.sendMail({
            from: '"No Reply" <noreply@example.com>',
            to: email,
            subject: 'Verify your Email',
            html: `Click <a href="${url}">here</a> to verify your email. Token: ${token}`,
        });
    }

    async sendPasswordResetEmail(email: string, token: string) {
        const url = `${this.configService.get<string>('APP_URL')}/api/auth/reset-password?token=${token}`; // Normally this would be a frontend URL
        await this.transporter.sendMail({
            from: '"No Reply" <noreply@example.com>',
            to: email,
            subject: 'Reset Password',
            html: `Click <a href="${url}">here</a> to reset your password. Token: ${token}`,
        }); // In real app, separate frontend reset page.
    }
}
