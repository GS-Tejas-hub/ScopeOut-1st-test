import { Controller, Post, Body, ValidationPipe, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto, SignInDto, VerifyEmailDto } from './dto/user.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('signup')
    async signUp(@Body(ValidationPipe) signUpDto: SignUpDto) {
        return await this.authService.signUp(signUpDto);
    }

    @Post('verify-email')
    verifyEmail(@Body(ValidationPipe) verifyEmailDto: VerifyEmailDto) {
        return this.authService.verifyEmail(verifyEmailDto);
    }

    @Post('signin')
    signIn(@Body(ValidationPipe) signInDto: SignInDto) {
        return this.authService.signIn(signInDto);
    }

    @Post('refresh-token')
    async refreshToken(@Body() body: { refreshToken: string }) {
        return this.authService.refreshToken(body.refreshToken);
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    async logout(@Req() req) {
        const refreshToken = req.headers.authorization?.split(' ')[1];
        return this.authService.logout(refreshToken);
    }

    @Post('forgot-password')
    async forgotPassword(@Body() body: { email: string }) {
        return this.authService.forgotPassword(body.email);
    }

    @Post('reset-password')
    async resetPassword(@Body() body: { token: string; newPassword: string }) {
        return this.authService.resetPassword(body.token, body.newPassword);
    }

    @Post('is-profile')
    isProfile(
        @Body(ValidationPipe) body: { email: string }) {
        return this.authService.isProfileExist(body.email);
    }


    @Post('profile')
    createProfile(
        @Body(ValidationPipe) createUserDto: CreateUserDto) {
        return this.authService.createUserProfile(createUserDto);
    }
}