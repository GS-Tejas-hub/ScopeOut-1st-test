
import { IsOptional, IsString, IsNotEmpty, IsObject, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  project_name?: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsObject()
  canvasData?: {
    nodes: any[];
    edges: any[];
    lastSaved: Date;
    thumbnail?: string;
  };

  @IsOptional()
  @IsArray()
  comments?: {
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

export class CreateProjectDto {
  @IsNotEmpty()
  @IsString()
  project_name: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsObject()
  canvasData?: {
    nodes: any[];
    edges: any[];
    lastSaved: Date;
    thumbnail?: string;
  };

  @IsOptional()
  @IsArray()
  comments?: {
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
