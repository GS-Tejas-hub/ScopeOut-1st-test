import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BlacklistedToken } from './schemas/blacklisted-token.schema';

@Injectable()
export class BlacklistedTokenService {
    constructor(
        @InjectModel(BlacklistedToken.name)
        private readonly blacklistedTokenModel: Model<BlacklistedToken>,
    ) { }

    async addToBlacklist(token: string, expiresAt: Date): Promise<void> {
        await this.blacklistedTokenModel.create({ token, expiresAt });
    }

    async isTokenBlacklisted(token: string): Promise<boolean> {
        const tokenEntry = await this.blacklistedTokenModel.findOne({ token });
        return !!tokenEntry;
    }

    async removeExpiredTokens(): Promise<void> {
        await this.blacklistedTokenModel.deleteMany({
            expiresAt: { $lt: new Date() },
        });
    }
}