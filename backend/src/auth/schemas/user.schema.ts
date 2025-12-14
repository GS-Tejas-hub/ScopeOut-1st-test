import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum UserRole {
    DESIGNER = 'designer',
    PRODUCT_MANAGER = 'productManager',
    MARKETER = 'marketer',
    ENTREPRENEUR = 'entrepreneur',
    DATA_ANALYST = 'dataAnalyist',
    DEVELOPER = 'developer',
    ADMIN = 'admin'
}
// fdf
@Schema({ timestamps: true, collection: 'users' })
export class User extends Document {
    @Prop({ required: true })
    fullName: string;

    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: true })
    password: string;

    @Prop({ type: String, enum: UserRole, default: UserRole.DESIGNER })
    role: UserRole;

    @Prop({ default: null })
    avatar: string;

    @Prop({ default: false })
    isEmailVerified: boolean;

    @Prop({ default: null })
    emailVerificationToken: string;

    @Prop({ default: null })
    emailVerificationTokenExpires: Date;

    @Prop({ default: null })
    source: string;
}

export const UserSchema = SchemaFactory.createForClass(User);