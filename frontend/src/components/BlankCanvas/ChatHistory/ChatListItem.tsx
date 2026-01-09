import React, { useState } from 'react';
import { Box, Typography, IconButton, Menu, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { Chat } from '../../../api/chat';

interface ChatListItemProps {
    chat: Chat;
    isActive: boolean;
    timeAgo: string;
    onSelect: () => void;
    onDelete: () => void;
    onRename?: (newTitle: string) => void;
}

// Get emoji based on chat title content
const getEmojiForChat = (title: string): string => {
    const lowerTitle = title.toLowerCase();

    // Design & UI
    if (lowerTitle.includes('design') || lowerTitle.includes('ui') || lowerTitle.includes('interface')) return '🎨';
    if (lowerTitle.includes('dashboard')) return '📊';
    if (lowerTitle.includes('landing') || lowerTitle.includes('page')) return '📄';
    if (lowerTitle.includes('mobile') || lowerTitle.includes('app')) return '📱';
    if (lowerTitle.includes('website') || lowerTitle.includes('web')) return '🌐';

    // Food & Delivery
    if (lowerTitle.includes('food') || lowerTitle.includes('restaurant') || lowerTitle.includes('delivery')) return '🍔';
    if (lowerTitle.includes('coffee') || lowerTitle.includes('cafe')) return '☕';

    // E-commerce
    if (lowerTitle.includes('shop') || lowerTitle.includes('store') || lowerTitle.includes('ecommerce')) return '🛒';
    if (lowerTitle.includes('checkout') || lowerTitle.includes('payment')) return '💳';

    // Social & Chat
    if (lowerTitle.includes('chat') || lowerTitle.includes('message')) return '💬';
    if (lowerTitle.includes('social')) return '👥';
    if (lowerTitle.includes('profile')) return '👤';

    // Tech & Development
    if (lowerTitle.includes('code') || lowerTitle.includes('develop')) return '💻';
    if (lowerTitle.includes('api') || lowerTitle.includes('backend')) return '⚙️';
    if (lowerTitle.includes('database')) return '🗄️';

    // Business
    if (lowerTitle.includes('business') || lowerTitle.includes('startup')) return '💼';
    if (lowerTitle.includes('analytics') || lowerTitle.includes('data')) return '📈';
    if (lowerTitle.includes('project')) return '📋';

    // Creative
    if (lowerTitle.includes('logo') || lowerTitle.includes('brand')) return '✨';
    if (lowerTitle.includes('color') || lowerTitle.includes('theme')) return '🎭';
    if (lowerTitle.includes('icon')) return '🔷';

    // Help & Support
    if (lowerTitle.includes('help') || lowerTitle.includes('how')) return '❓';
    if (lowerTitle.includes('fix') || lowerTitle.includes('bug')) return '🔧';

    // Default
    return '💭';
};

const ChatListItem: React.FC<ChatListItemProps> = ({
    chat,
    isActive,
    timeAgo,
    onSelect,
    onDelete,
    onRename,
}) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const isMenuOpen = Boolean(anchorEl);

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleDelete = () => {
        handleMenuClose();
        onDelete();
    };

    const handleRename = () => {
        handleMenuClose();
        const newTitle = prompt('Enter new title:', chat.title);
        if (newTitle && newTitle.trim() && onRename) {
            onRename(newTitle.trim());
        }
    };

    const emoji = getEmojiForChat(chat.title);
    const displayTitle = chat.title || 'New Chat';

    return (
        <>
            <Box
                className={`chat-list-item ${isActive ? 'active' : ''}`}
                onClick={onSelect}
            >
                <span className="chat-item-emoji">{emoji}</span>

                <Box className="chat-item-content">
                    <Typography className="chat-item-title" title={displayTitle}>
                        {displayTitle}
                    </Typography>
                    <Box className="chat-item-meta">
                        <span className="time">{timeAgo}</span>
                        {chat.messageCount > 0 && (
                            <span className="messages">
                                <ChatBubbleOutlineIcon sx={{ fontSize: 9 }} />
                                {chat.messageCount}
                            </span>
                        )}
                    </Box>
                </Box>

                <Box className="chat-item-menu">
                    <IconButton
                        size="small"
                        onClick={handleMenuClick}
                        aria-label="chat options"
                    >
                        <MoreVertIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                </Box>
            </Box>

            <Menu
                anchorEl={anchorEl}
                open={isMenuOpen}
                onClose={handleMenuClose}
                onClick={(e) => e.stopPropagation()}
                className="chat-item-menu-dropdown"
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{
                    sx: {
                        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '10px',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
                        minWidth: 140,
                        mt: 0.5,
                    }
                }}
            >
                {onRename && (
                    <MenuItem onClick={handleRename} sx={{
                        color: 'rgba(255, 255, 255, 0.85)',
                        fontSize: '13px',
                        py: 1,
                        '&:hover': {
                            background: 'rgba(43, 119, 110, 0.2)',
                        }
                    }}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                            <EditOutlinedIcon sx={{ fontSize: 18, color: 'rgba(255, 255, 255, 0.7)' }} />
                        </ListItemIcon>
                        <ListItemText primaryTypographyProps={{ fontSize: 13 }}>
                            Rename
                        </ListItemText>
                    </MenuItem>
                )}
                <MenuItem onClick={handleDelete} sx={{
                    color: '#ff6b6b',
                    fontSize: '13px',
                    py: 1,
                    '&:hover': {
                        background: 'rgba(255, 107, 107, 0.15)',
                    }
                }}>
                    <ListItemIcon sx={{ minWidth: 32 }}>
                        <DeleteOutlineIcon sx={{ fontSize: 18, color: '#ff6b6b' }} />
                    </ListItemIcon>
                    <ListItemText primaryTypographyProps={{ fontSize: 13, color: '#ff6b6b' }}>
                        Delete
                    </ListItemText>
                </MenuItem>
            </Menu>
        </>
    );
};

export default ChatListItem;
