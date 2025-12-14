import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BlacklistedTokenService } from 'src/auth/blacklisted-token.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(
        @Inject(forwardRef(() => BlacklistedTokenService))
        private blacklistedTokenService: BlacklistedTokenService) {
        super();
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = request.headers.authorization?.split(' ')[1];

        if (!token) {
            throw new UnauthorizedException('No token provided');
        }

        // Check if token is blacklisted
        const isBlacklisted = await this.blacklistedTokenService.isTokenBlacklisted(token);
        if (isBlacklisted) {
            throw new UnauthorizedException('Token has been blacklisted');
        }

        // Call the parent AuthGuard to validate JWT and attach user
        return super.canActivate(context) as Promise<boolean>;
    }
}