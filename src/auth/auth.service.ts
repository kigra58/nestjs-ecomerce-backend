import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';
import { User } from '../user/entities/user.entity';
import { MailService } from '../mail/mail.service';
import { InjectRepository } from '@nestjs/typeorm';
import { EmailVerificationToken } from './entities/email-verification-token.entity';
import { PasswordResetToken } from './entities/password-reset-token.entity';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { AuditLogService } from '../audit-log/audit-log.service';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    constructor(
        private userService: UserService,
        private jwtService: JwtService,
        private mailService: MailService,
        private auditLogService: AuditLogService,
        @InjectRepository(EmailVerificationToken)
        private emailTokenRepo: Repository<EmailVerificationToken>,
        @InjectRepository(PasswordResetToken)
        private passwordTokenRepo: Repository<PasswordResetToken>,
    ) { }

    async register(registerDto: RegisterDto) {
        const existing = await this.userService.findByEmail(registerDto.email);
        if (existing) throw new BadRequestException('Email already exists');

        const hashedPassword = await bcrypt.hash(registerDto.password, 10);
        const user = await this.userService.create({
            ...registerDto,
            password: hashedPassword,
        });

        const token = uuidv4();
        await this.emailTokenRepo.save({
            userId: user.id,
            token,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        });

        await this.mailService.sendVerificationEmail(user.email, token);
        await this.auditLogService.log({ action: 'REGISTER', entity: 'User', entityId: user.id, userId: user.id });

        return { message: 'User registered. Please verify email.' };
    }

    async login(user: User) {
        const payload = { sub: user.id, email: user.email, role: user.role };
        await this.auditLogService.log({ action: 'LOGIN', entity: 'User', entityId: user.id, userId: user.id });
        return {
            access_token: this.jwtService.sign(payload),
        };
    }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.userService.findByEmail(email);
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async verifyEmail(token: string) {
        const verificationToken = await this.emailTokenRepo.findOne({ where: { token, isUsed: false } });
        if (!verificationToken || verificationToken.expiresAt < new Date()) {
            throw new BadRequestException('Invalid or expired token');
        }

        await this.userService.update(verificationToken.userId, { isEmailVerified: true });
        await this.emailTokenRepo.update(verificationToken.id, { isUsed: true });
        await this.auditLogService.log({ action: 'EMAIL_VERIFIED', entity: 'User', entityId: verificationToken.userId, userId: verificationToken.userId });
        return { message: 'Email verified successfully' };
    }

    async forgotPassword(email: string) {
        const user = await this.userService.findByEmail(email);
        if (!user) return { message: 'If email exists, reset link sent' };

        const token = uuidv4();
        await this.passwordTokenRepo.save({
            userId: user.id,
            token,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
        });

        await this.mailService.sendPasswordResetEmail(email, token);
        await this.auditLogService.log({ action: 'FORGOT_PASSWORD', entity: 'User', entityId: user.id, userId: user.id });
        return { message: 'If email exists, reset link sent' };
    }

    async resetPassword(token: string, newPass: string) {
        const resetToken = await this.passwordTokenRepo.findOne({ where: { token, isUsed: false } });
        if (!resetToken || resetToken.expiresAt < new Date()) {
            throw new BadRequestException('Invalid or expired token');
        }

        const hashedPassword = await bcrypt.hash(newPass, 10);
        await this.userService.update(resetToken.userId, { password: hashedPassword });
        await this.passwordTokenRepo.update(resetToken.id, { isUsed: true });
        await this.auditLogService.log({ action: 'RESET_PASSWORD', entity: 'User', entityId: resetToken.userId, userId: resetToken.userId });

        return { message: 'Password reset successfully' };
    }
}
