import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserSchema } from './schemas/user.schema';
import { JwtStrategy } from './jwt.strategy';
import { MailModule } from '../mail/mail.module';
import { UserModule } from 'src/user/user.module';
import { BlacklistedToken, BlacklistedTokenSchema } from './schemas/blacklisted-token.schema';
import { BlacklistedTokenService } from './blacklisted-token.service';

@Module({
    imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: config.get<string>('JWT_EXPIRES') || '30d',
                },
            }),
        }),
        MongooseModule.forFeature([
            { name: 'User', schema: UserSchema, collection: 'users' },
            { name: BlacklistedToken.name, schema: BlacklistedTokenSchema }
        ]),
        MailModule,
        forwardRef(() => UserModule)
    ],
    providers: [AuthService, JwtStrategy, BlacklistedTokenService],
    controllers: [AuthController],
    exports: [AuthService, JwtStrategy, PassportModule, BlacklistedTokenService],
})
export class AuthModule { }