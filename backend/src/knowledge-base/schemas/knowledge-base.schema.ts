import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum Category {
    AVAILABLE = 'available',
    DRAFT = 'draft'
}

export type KnowledgeBaseDocument = KnowledgeBase & Document;

export class DocumentInfo {
    @Prop({ required: true })
    filename: string;

    @Prop()
    name: string;

    @Prop()
    url: string; // GCS public URL

    @Prop({ required: true })
    size: string;

    @Prop({ required: true, default: ['Data'] })
    tags: string[];

    @Prop()
    type: string;

    @Prop({ required: true })
    create: Date;
}

@Schema({ timestamps: true })
export class KnowledgeBase {
    @Prop({ required: true })
    name: string;

    @Prop()
    description: string;

    @Prop({ type: [DocumentInfo], default: [] })
    documents: DocumentInfo[];

    @Prop({ type: String, enum: Category, default: null })
    category: Category | null;
}

export const KnowledgeBaseSchema = SchemaFactory.createForClass(KnowledgeBase);