import React, { useState, useEffect, useCallback, useImperativeHandle, forwardRef } from 'react';
import { Box, Typography, IconButton, Tooltip, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import HistoryIcon from '@mui/icons-material/History';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Chat, getChats, deleteChat, updateChatTitle } from '../../../api/chat';
import ChatListItem from './ChatListItem';
import './styles/ChatHistory.css';

export interface ChatHistoryProps {
    projectId: string;
    currentChatId: string | null;
    onChatSelect: (chatId: string) => void;
    onNewChat: () => void;
    onChatListUpdated?: (chats: Chat[]) => void;
    // New prop to allow parent to pass in a newly created chat for immediate display
    newlyCreatedChat?: Chat | null;
}

// Exposed methods for parent component to call
export interface ChatHistoryRef {
    refreshChats: () => Promise<void>;
    addChatToList: (chat: Chat) => void;
    updateChatInList: (chatId: string, updates: Partial<Chat>) => void;
}

const ChatHistoryComponent = forwardRef<ChatHistoryRef, ChatHistoryProps>(({
    projectId,
    currentChatId,
    onChatSelect,
    onNewChat,
    onChatListUpdated,
    newlyCreatedChat,
}, ref) => {
    const [chats, setChats] = useState<Chat[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadChats = useCallback(async () => {
        if (!projectId) return;

        setIsLoading(true);
        setError(null);
        try {
            const fetchedChats = await getChats(projectId);
            setChats(fetchedChats);
            onChatListUpdated?.(fetchedChats);
        } catch (err) {
            console.error('Failed to load chats:', err);
            setError('Failed to load chat history');
        } finally {
            setIsLoading(false);
        }
    }, [projectId, onChatListUpdated]);

    // Add a chat directly to the list (for immediate display)
    const addChatToList = useCallback((chat: Chat) => {
        console.log('[ChatHistory] Adding new chat to list:', chat.chatId, 'title:', chat.title);
        setChats(prev => {
            // Check if chat already exists
            if (prev.some(c => c.chatId === chat.chatId)) {
                return prev;
            }
            const updated = [chat, ...prev];
            onChatListUpdated?.(updated);
            return updated;
        });
    }, [onChatListUpdated]);

    // Update a specific chat in the list (for title updates)
    const updateChatInList = useCallback((chatId: string, updates: Partial<Chat>) => {
        console.log('[ChatHistory] Updating chat in list:', chatId, 'updates:', updates);
        setChats(prev => {
            const updated = prev.map(c =>
                c.chatId === chatId ? { ...c, ...updates } : c
            );
            onChatListUpdated?.(updated);
            return updated;
        });
    }, [onChatListUpdated]);

    // Expose methods to parent via ref
    useImperativeHandle(ref, () => ({
        refreshChats: loadChats,
        addChatToList,
        updateChatInList,
    }), [loadChats, addChatToList, updateChatInList]);

    useEffect(() => {
        loadChats();
    }, [loadChats]);

    // Handle newly created chat from parent
    useEffect(() => {
        if (newlyCreatedChat) {
            addChatToList(newlyCreatedChat);
        }
    }, [newlyCreatedChat, addChatToList]);

    const handleDeleteChat = async (chatId: string) => {
        try {
            await deleteChat(chatId);
            const updatedChats = chats.filter((c) => c.chatId !== chatId);
            setChats(updatedChats);
            onChatListUpdated?.(updatedChats);

            // If deleted the current chat, start a new one
            if (currentChatId === chatId) {
                onNewChat();
            }
        } catch (err) {
            console.error('Failed to delete chat:', err);
        }
    };

    const handleRenameChat = async (chatId: string, newTitle: string) => {
        try {
            const updated = await updateChatTitle(chatId, newTitle);
            const updatedChats = chats.map((c) =>
                c.chatId === chatId ? { ...c, title: updated.title } : c
            );
            setChats(updatedChats);
            onChatListUpdated?.(updatedChats);
        } catch (err) {
            console.error('Failed to rename chat:', err);
        }
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    if (isCollapsed) {
        return (
            <Box className="chat-history-collapsed">
                <Tooltip title="Expand chat history" placement="right">
                    <IconButton onClick={() => setIsCollapsed(false)} size="small">
                        <ChevronRightIcon />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Chat history" placement="right">
                    <IconButton size="small" disabled>
                        <HistoryIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="New chat" placement="right">
                    <IconButton onClick={onNewChat} size="small" color="primary">
                        <AddIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>
        );
    }

    return (
        <Box className="chat-history-container">
            <Box className="chat-history-header">
                <Box className="chat-history-title">
                    <HistoryIcon fontSize="small" />
                    <Typography variant="subtitle2">Chat History</Typography>
                </Box>
                <Box className="chat-history-actions">
                    <Tooltip title="New chat">
                        <IconButton onClick={onNewChat} size="small" color="primary">
                            <AddIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Collapse">
                        <IconButton onClick={() => setIsCollapsed(true)} size="small">
                            <ChevronLeftIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            <Box className="chat-history-list">
                {isLoading ? (
                    <Box className="chat-history-loading">
                        <CircularProgress size={24} />
                        <Typography variant="caption">Loading chats...</Typography>
                    </Box>
                ) : error ? (
                    <Box className="chat-history-error">
                        <Typography variant="caption" color="error">
                            {error}
                        </Typography>
                    </Box>
                ) : chats.length === 0 ? (
                    <Box className="chat-history-empty">
                        <Typography variant="body2" color="text.secondary">
                            No chats yet
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Start a conversation to see it here
                        </Typography>
                    </Box>
                ) : (
                    chats.map((chat) => (
                        <ChatListItem
                            key={chat.chatId}
                            chat={chat}
                            isActive={chat.chatId === currentChatId}
                            timeAgo={formatTimeAgo(chat.lastMessageAt)}
                            onSelect={() => onChatSelect(chat.chatId)}
                            onDelete={() => handleDeleteChat(chat.chatId)}
                            onRename={(newTitle) => handleRenameChat(chat.chatId, newTitle)}
                        />
                    ))
                )}
            </Box>
        </Box>
    );
});

ChatHistoryComponent.displayName = 'ChatHistory';

// Export the component with ref support
export const ChatHistory = ChatHistoryComponent;
