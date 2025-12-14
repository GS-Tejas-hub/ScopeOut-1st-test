import { useState, useEffect, useCallback, useRef } from 'react';
import { Comment } from '../components/BlankCanvas/Comments/types';
import { commentsAPI } from '../api/comments';
import { useUser } from '../context/UserContext';

interface UseCommentsProps {
    canvasId: string;
    initialComments?: Comment[];
}

interface UseCommentsReturn {
    comments: Comment[];
    loading: boolean;
    error: string | null;
    addComment: (comment: Omit<Comment, 'id' | 'createdAt'>) => Promise<void>;
    updateComment: (commentId: string, updates: Partial<Comment>) => Promise<void>;
    deleteComment: (commentId: string) => Promise<void>;
    addReply: (commentId: string, replyText: string) => Promise<void>;
    updateCommentPosition: (commentId: string, position: { x: number; y: number }) => Promise<void>;
    updateCommentColor: (commentId: string, color: string) => Promise<void>;
    updateCommentResolved: (commentId: string, isResolved: boolean) => Promise<void>;
    updateCommentFollowStatus: (commentId: string, isFollowingThread: boolean) => Promise<void>;
    updateCommentReadStatus: (commentId: string, isUnread: boolean) => Promise<void>;
    updateCommentPinStatus: (commentId: string, isPinned: boolean) => Promise<void>;
    refreshComments: () => Promise<void>;
}

export const useComments = ({ canvasId, initialComments = [] }: UseCommentsProps): UseCommentsReturn => {
    const [comments, setComments] = useState<Comment[]>(initialComments);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { user } = useUser();
    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Debounced save function
    const debouncedSave = useCallback((commentId: string, updates: Partial<Comment>) => {
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = setTimeout(async () => {
            try {
                await commentsAPI.updateComment(commentId, updates);
                console.log('Comment auto-saved:', commentId, updates);
            } catch (err) {
                console.error('Failed to auto-save comment:', err);
                setError('Failed to save changes');
            }
        }, 1000); // 1 second debounce
    }, []);

    // Load comments on mount
    useEffect(() => {
        const loadComments = async () => {
            if (!canvasId) {
                console.log('No canvasId provided, using initial comments');
                setComments(initialComments);
                return;
            }

            console.log('Loading comments for canvasId:', canvasId);
            setLoading(true);
            setError(null);

            try {
                const response = await commentsAPI.getComments(canvasId);
                console.log('API response:', response);
                if (response.success && response.data) {
                    setComments(response.data);
                    console.log('Comments loaded successfully:', response.data.length);
                } else {
                    console.log('API returned error, using initial comments:', response.error);
                    setComments(initialComments);
                    setError(response.error || 'Failed to load comments');
                }
            } catch (err) {
                console.error('Failed to load comments from API, using initial comments:', err);
                setComments(initialComments);
                setError('Failed to load comments');
            } finally {
                setLoading(false);
            }
        };

        loadComments();
    }, [canvasId, initialComments]);

    // Add a new comment
    const addComment = useCallback(async (comment: Omit<Comment, 'id' | 'createdAt'>) => {
        if (!canvasId) return;

        setLoading(true);
        setError(null);

        try {
            const response = await commentsAPI.createComment(canvasId, comment);
            if (response.success && response.data) {
                setComments(prev => [...prev, response.data!]);
            } else {
                setError(response.error || 'Failed to create comment');
            }
        } catch (err) {
            console.error('Failed to create comment:', err);
            setError('Failed to create comment');
        } finally {
            setLoading(false);
        }
    }, [canvasId]);

    // Update a comment (with debounced auto-save)
    const updateComment = useCallback(async (commentId: string, updates: Partial<Comment>) => {
        // Optimistically update local state
        setComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, ...updates } : comment
        ));

        // Debounced API save
        debouncedSave(commentId, updates);
    }, [debouncedSave]);

    // Delete a comment
    const deleteComment = useCallback(async (commentId: string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await commentsAPI.deleteComment(commentId);
            if (response.success) {
                setComments(prev => prev.filter(comment => comment.id !== commentId));
            } else {
                setError(response.error || 'Failed to delete comment');
            }
        } catch (err) {
            console.error('Failed to delete comment:', err);
            setError('Failed to delete comment');
        } finally {
            setLoading(false);
        }
    }, []);

    // Add a reply to a comment
    const addReply = useCallback(async (commentId: string, replyText: string) => {
        if (!user) return;

        const reply = {
            text: replyText,
            author: {
                name: user.fullName,
                avatar: user.avatar
            }
        };

        setLoading(true);
        setError(null);

        try {
            const response = await commentsAPI.addReply(commentId, reply);
            if (response.success && response.data) {
                setComments(prev => prev.map(comment =>
                    comment.id === commentId ? response.data! : comment
                ));
            } else {
                setError(response.error || 'Failed to add reply');
            }
        } catch (err) {
            console.error('Failed to add reply:', err);
            setError('Failed to add reply');
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Update comment position
    const updateCommentPosition = useCallback(async (commentId: string, position: { x: number; y: number }) => {
        // Optimistically update local state
        setComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, position } : comment
        ));

        // Debounced API save
        debouncedSave(commentId, { position });
    }, [debouncedSave]);

    // Update comment color
    const updateCommentColor = useCallback(async (commentId: string, color: string) => {
        // Optimistically update local state
        setComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, selectedColor: color } : comment
        ));

        // Debounced API save
        debouncedSave(commentId, { selectedColor: color });
    }, [debouncedSave]);

    // Update comment resolved status
    const updateCommentResolved = useCallback(async (commentId: string, isResolved: boolean) => {
        // Optimistically update local state
        setComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, isResolved } : comment
        ));

        // Debounced API save
        debouncedSave(commentId, { isResolved });
    }, [debouncedSave]);

    // Update comment follow status
    const updateCommentFollowStatus = useCallback(async (commentId: string, isFollowingThread: boolean) => {
        // Optimistically update local state
        setComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, isFollowingThread } : comment
        ));

        // Debounced API save
        debouncedSave(commentId, { isFollowingThread });
    }, [debouncedSave]);

    // Update comment read status
    const updateCommentReadStatus = useCallback(async (commentId: string, isUnread: boolean) => {
        // Optimistically update local state
        setComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, isUnread } : comment
        ));

        // Debounced API save
        debouncedSave(commentId, { isUnread });
    }, [debouncedSave]);

    // Update comment pin status
    const updateCommentPinStatus = useCallback(async (commentId: string, isPinned: boolean) => {
        // Optimistically update local state
        setComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, isPinned } : comment
        ));

        // Debounced API save
        debouncedSave(commentId, { isPinned });
    }, [debouncedSave]);

    // Refresh comments from server
    const refreshComments = useCallback(async () => {
        if (!canvasId) return;

        setLoading(true);
        setError(null);

        try {
            const response = await commentsAPI.getComments(canvasId);
            if (response.success && response.data) {
                setComments(response.data);
            } else {
                setError(response.error || 'Failed to refresh comments');
            }
        } catch (err) {
            console.error('Failed to refresh comments:', err);
            setError('Failed to refresh comments');
        } finally {
            setLoading(false);
        }
    }, [canvasId]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }
        };
    }, []);

    return {
        comments,
        loading,
        error,
        addComment,
        updateComment,
        deleteComment,
        addReply,
        updateCommentPosition,
        updateCommentColor,
        updateCommentResolved,
        updateCommentFollowStatus,
        updateCommentReadStatus,
        updateCommentPinStatus,
        refreshComments,
    };
};
