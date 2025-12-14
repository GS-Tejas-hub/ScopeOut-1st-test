export interface AuthResponse {
    message: string;
    token?: string;
    user?: {
        id: string;
        fullName: string;
        email: string;
    };
}

export interface SignupRequest {
    fullName: string;
    email: string;
    password: string;
}

export interface SigninRequest {
    email: string;
    password: string;
}

export interface CreateUserRequest {
    fullName?: string;
    email?: string;
    password?: string;
    avatar?: string;
    isEmailVerified?: boolean;
}
export interface UpdateUserRequest {
    userId: string;
    email?: string;
    password?: string;
    avatar?: string;
    fullName?: string;
    role?: string;
}


export interface VerifyEmailRequest {
    token: string;
    role: string;
    source: string;
}

export interface User {
    role: string;
    source: string;
}

export interface KnowledgeBaseRequest {
    name: string;
    description: string;
}

export interface KnowledgeBaseUploadRequest {
    formData: any;
    id: string;
}

export interface KnowledgeBaseDeleteRequest {
    id: string;
    filename: string;
}

export interface ProjectRequest {
    project_name: string;
    canvasData?: {
        nodes: any[];
        edges: any[];
        lastSaved: Date;
    };
}

export interface CanvasData {
    nodes: any[];
    edges: any[];
    thumbnail?: string;
}

export interface Project {
    _id: string;
    project_name: string;
    thumbail?: string;
    canvasData?: {
        nodes: any[];
        edges: any[];
        lastSaved: Date;
    };
    createdAt: Date;
    updatedAt: Date;
}