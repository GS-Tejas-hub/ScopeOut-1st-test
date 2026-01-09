import apiClient from './axiosConfig';

// ===================== TYPES =====================

export interface Chat {
    _id: string;
    chatId: string;
    projectId: string;
    title: string;
    status: 'active' | 'archived';
    messageCount: number;
    lastMessageAt: string;
    metadata: {
        firstMessagePreview: string;
        primaryIntent: string;
        tags: string[];
    };
    createdAt: string;
    updatedAt: string;
}

export interface MessageAttachment {
    name: string;
    type: string;
    url?: string;
    size?: number;
}

export interface AiMetadata {
    provider: string;
    model: string;
    intent: string;
    phase: string;
    thinking: string;
    plan?: {
        summary: string;
        steps: Array<{ step: number; title: string; description: string }>;
    };
    isComplex: boolean;
    timeTaken: string;
}

export interface DesignData {
    hasDesign: boolean;
    reactFiles?: Record<string, string>;
    htmlContent?: string;
    generatedAppId?: string;
}

export interface Message {
    messageId: string;
    chatId: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    attachments?: MessageAttachment[];
    aiMetadata?: AiMetadata;
    designData?: DesignData;
    requirementData?: any;
}

export interface ChatWithMessages extends Chat {
    messages: Message[];
}

export interface GeneratedAppFile {
    fileName: string;
    path: string;
    code: string;
    language: string;
    isEntryPoint?: boolean;
}

export interface GeneratedApp {
    generatedAppId: string;
    chatId: string;
    messageId?: string;
    appName: string;
    description?: string;
    totalPages: number;
    files: GeneratedAppFile[];
    designSystem?: {
        primaryColor: string;
        secondaryColor: string;
        accentColor: string;
        backgroundColor: string;
        fontFamily: string;
    };
    generationMetadata?: {
        provider: string;
        model: string;
        timeTaken: string;
        promptUsed: string;
    };
    createdAt: string;
}

export interface ChatStats {
    totalChats: number;
    totalMessages: number;
    totalApps: number;
}

// ===================== CHAT CRUD =====================
// Note: apiClient baseURL may already include /api, so we don't add it here

/**
 * Create a new chat for a project
 */
export const createChat = async (
    projectId: string,
    initialMessage?: string
): Promise<Chat> => {
    console.log('[ChatAPI] createChat called - projectId:', projectId, 'initialMessage:', initialMessage?.substring(0, 50));
    try {
        const response = await apiClient.post<{ success: boolean; data: Chat }>('/chats', {
            projectId,
            initialMessage,
        });
        console.log('[ChatAPI] createChat success - chatId:', response.data.data.chatId);
        return response.data.data;
    } catch (error: any) {
        console.error('[ChatAPI] createChat FAILED:', error?.response?.data || error.message);
        throw error;
    }
};

/**
 * Get all chats for a project
 */
export const getChats = async (
    projectId: string,
    status: 'active' | 'archived' = 'active',
    limit?: number,
    offset?: number
): Promise<Chat[]> => {
    console.log('[ChatAPI] getChats called - projectId:', projectId);
    try {
        const params = new URLSearchParams();
        params.append('projectId', projectId);
        params.append('status', status);
        if (limit) params.append('limit', limit.toString());
        if (offset) params.append('offset', offset.toString());

        const response = await apiClient.get<{ success: boolean; data: Chat[]; count: number }>(
            `/chats?${params.toString()}`
        );
        console.log('[ChatAPI] getChats success - found', response.data.data.length, 'chats');
        return response.data.data;
    } catch (error: any) {
        console.error('[ChatAPI] getChats FAILED:', error?.response?.data || error.message);
        throw error;
    }
};

/**
 * Get a chat with all its messages
 */
export const getChatWithMessages = async (
    chatId: string,
    options?: { limit?: number; before?: string }
): Promise<ChatWithMessages> => {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.before) params.append('before', options.before);

    const url = params.toString() ? `/chats/${chatId}?${params.toString()}` : `/chats/${chatId}`;
    const response = await apiClient.get<{ success: boolean; data: ChatWithMessages }>(url);
    return response.data.data;
};

/**
 * Update chat title
 */
export const updateChatTitle = async (chatId: string, title: string): Promise<Chat> => {
    const response = await apiClient.patch<{ success: boolean; data: Chat }>(
        `/chats/${chatId}/title`,
        { title }
    );
    return response.data.data;
};

/**
 * Delete a chat (hard delete)
 */
export const deleteChat = async (chatId: string): Promise<void> => {
    await apiClient.delete(`/chats/${chatId}`);
};

/**
 * Archive a chat (soft delete)
 */
export const archiveChat = async (chatId: string): Promise<void> => {
    await apiClient.post(`/chats/${chatId}/archive`);
};

// ===================== MESSAGES =====================

/**
 * Add a message to a chat
 */
export const addMessage = async (
    chatId: string,
    message: {
        role: 'user' | 'assistant';
        content: string;
        attachments?: MessageAttachment[];
        aiMetadata?: Partial<AiMetadata>;
        designData?: Partial<DesignData>;
    }
): Promise<Message> => {
    const response = await apiClient.post<{ success: boolean; data: Message }>(
        `/chats/${chatId}/messages`,
        message
    );
    return response.data.data;
};

/**
 * Get messages for a chat
 */
export const getMessages = async (
    chatId: string,
    options?: { limit?: number; before?: string }
): Promise<Message[]> => {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.before) params.append('before', options.before);

    const url = params.toString()
        ? `/chats/${chatId}/messages?${params.toString()}`
        : `/chats/${chatId}/messages`;
    const response = await apiClient.get<{ success: boolean; data: Message[] }>(url);
    return response.data.data;
};

// ===================== GENERATED APPS =====================

/**
 * Save a generated app
 */
export const saveGeneratedApp = async (
    chatId: string,
    appData: {
        messageId?: string;
        appName: string;
        description?: string;
        totalPages?: number;
        files: GeneratedAppFile[];
        designSystem?: GeneratedApp['designSystem'];
        generationMetadata?: GeneratedApp['generationMetadata'];
    }
): Promise<GeneratedApp> => {
    const response = await apiClient.post<{ success: boolean; data: GeneratedApp }>(
        `/chats/${chatId}/apps`,
        appData
    );
    return response.data.data;
};

/**
 * Get all generated apps for a chat
 */
export const getGeneratedApps = async (chatId: string): Promise<GeneratedApp[]> => {
    const response = await apiClient.get<{ success: boolean; data: GeneratedApp[] }>(
        `/chats/${chatId}/apps`
    );
    return response.data.data;
};

/**
 * Get a specific generated app
 */
export const getGeneratedApp = async (
    chatId: string,
    appId: string
): Promise<GeneratedApp> => {
    const response = await apiClient.get<{ success: boolean; data: GeneratedApp }>(
        `/chats/${chatId}/apps/${appId}`
    );
    return response.data.data;
};

/**
 * Download generated app as file
 */
export const downloadGeneratedApp = async (
    chatId: string,
    appId: string
): Promise<Blob> => {
    const response = await apiClient.get(`/chats/${chatId}/apps/${appId}/download`, {
        responseType: 'blob',
    });
    return response.data;
};

// ===================== STATS =====================

/**
 * Get chat statistics for the current user
 */
export const getChatStats = async (): Promise<ChatStats> => {
    const response = await apiClient.get<{ success: boolean; data: ChatStats }>(
        '/chats/user/stats'
    );
    return response.data.data;
};
