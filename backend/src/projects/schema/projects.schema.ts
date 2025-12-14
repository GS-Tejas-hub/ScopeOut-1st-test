import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { Document, Types } from "mongoose"

@Schema({ timestamps: true, collection: "projects" })
export class Projects extends Document {
    @Prop({ default: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSis4XLTe2vu-tijNp-1fTD86CwHMAIcTkMGQ&s" })
    thumbail: string;

    @Prop({ required: true })
    project_name: string;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    user: Types.ObjectId;

    @Prop({ default: false })
    isDeletedProject: boolean;

    @Prop({ type: Object, default: {} })
    canvasData: {
        nodes: any[];
        edges: any[];
        lastSaved: Date;
        thumbnail?: string;
    };

    @Prop({ type: [Object], default: [] })
    comments: {
        text: string;
        position: {
            x: number;
            y: number;
        };
        originalPosition: {
            x: number;
            y: number;
        };
        author: {
            name: string;
            avatar?: string;
        };
        timestamp: string;
        replies: any[];
        isResolved: boolean;
        isFollowingThread: boolean;
        isPinned: boolean;
        isUnread: boolean;
        selectedColor: string;
        attachedToComponent?: string;
        componentRelativePosition?: {
            x: number;
            y: number;
        };
    }[];

}

export const ProjectSchema = SchemaFactory.createForClass(Projects)