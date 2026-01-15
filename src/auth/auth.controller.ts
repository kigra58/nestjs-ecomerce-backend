import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ENDPOINTS } from '../common/constants/endpoints';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller(ENDPOINTS.AUTH.BASE)
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post(ENDPOINTS.AUTH.REGISTER)
    async register(@Body() body: RegisterDto) {
        return this.authService.register(body);
    }

    @Post(ENDPOINTS.AUTH.LOGIN)
    async login(@Body() body: LoginDto) {
        const user = await this.authService.validateUser(body.email, body.password);
        if (!user) {
            return { message: 'Invalid credentials' };
        }
        return this.authService.login(user);
    }

    @Get(ENDPOINTS.AUTH.VERIFY_EMAIL)
    async verifyEmail(@Query() query: VerifyEmailDto) {
        return this.authService.verifyEmail(query.token);
    }

    @Post(ENDPOINTS.AUTH.FORGOT_PASSWORD)
    async forgotPassword(@Body() body: ForgotPasswordDto) {
        return this.authService.forgotPassword(body.email);
    }

    @Post(ENDPOINTS.AUTH.RESET_PASSWORD)
    async resetPassword(@Body() body: ResetPasswordDto) {
        return this.authService.resetPassword(body.token, body.password);
    }
}
