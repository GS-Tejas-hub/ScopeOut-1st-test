import { Comment } from '../components/BlankCanvas/Comments/types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export interface CommentResponse {
    success: boolean;
    data?: Comment;
    error?: string;
}

export interface CommentsResponse {
    success: boolean;
    data?: Comment[];
    error?: string;
}

class CommentsAPI {
    private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${API_BASE_URL}${endpoint}`;
        const token = localStorage.getItem('authToken');

        const config: RequestInit = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Get all comments for a canvas
    async getComments(canvasId: string): Promise<CommentsResponse> {
        return this.request<CommentsResponse>(`/comments/canvas/${canvasId}`);
    }

    // Create a new comment
    async createComment(canvasId: string, comment: Omit<Comment, 'id' | 'createdAt'>): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/canvas/${canvasId}`, {
            method: 'POST',
            body: JSON.stringify(comment),
        });
    }

    // Update an existing comment
    async updateComment(commentId: string, updates: Partial<Comment>): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        });
    }

    // Delete a comment
    async deleteComment(commentId: string): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}`, {
            method: 'DELETE',
        });
    }

    // Add a reply to a comment
    async addReply(commentId: string, reply: { text: string; author: { name: string; avatar?: string } }): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}/replies`, {
            method: 'POST',
            body: JSON.stringify(reply),
        });
    }

    // Update comment position
    async updateCommentPosition(commentId: string, position: { x: number; y: number }): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}/position`, {
            method: 'PATCH',
            body: JSON.stringify({ position }),
        });
    }

    // Update comment color
    async updateCommentColor(commentId: string, selectedColor: string): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}/color`, {
            method: 'PATCH',
            body: JSON.stringify({ selectedColor }),
        });
    }

    // Mark comment as resolved/unresolved
    async updateCommentResolved(commentId: string, isResolved: boolean): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}/resolved`, {
            method: 'PATCH',
            body: JSON.stringify({ isResolved }),
        });
    }

    // Update comment follow status
    async updateCommentFollowStatus(commentId: string, isFollowingThread: boolean): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}/follow`, {
            method: 'PATCH',
            body: JSON.stringify({ isFollowingThread }),
        });
    }

    // Mark comment as read/unread
    async updateCommentReadStatus(commentId: string, isUnread: boolean): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}/read`, {
            method: 'PATCH',
            body: JSON.stringify({ isUnread }),
        });
    }

    // Pin/unpin comment
    async updateCommentPinStatus(commentId: string, isPinned: boolean): Promise<CommentResponse> {
        return this.request<CommentResponse>(`/comments/${commentId}/pin`, {
            method: 'PATCH',
            body: JSON.stringify({ isPinned }),
        });
    }
}

export const commentsAPI = new CommentsAPI();
