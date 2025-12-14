import React, { useState } from 'react';
import {
    Box,
    Typography,
} from '@mui/material';
import {
    MarkEmailUnread as MarkUnreadIcon,
    Notifications as FollowThreadIcon,
    NotificationsOff as FollowThreadOffIcon,
    PushPin as PinIcon,
    Link as CopyLinkIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';

interface CommentContextMenuProps {
    anchorEl: HTMLElement | null;
    open: boolean;
    onMarkUnread: () => void;
    onFollowThread: (follow: boolean) => void;
    onPin: () => void;
    onCopyLink: () => void;
    onDelete: () => void;
    isFollowingThread?: boolean;
}

const CommentContextMenu: React.FC<CommentContextMenuProps> = ({
    anchorEl,
    open,
    onMarkUnread,
    onFollowThread,
    onPin,
    onCopyLink,
    onDelete,
    isFollowingThread = false,
}) => {
    const [isFollowing, setIsFollowing] = useState(isFollowingThread);

    const handleFollowThread = () => {
        const newFollowState = !isFollowing;
        console.log('Follow thread toggled:', newFollowState);
        setIsFollowing(newFollowState);
        onFollowThread(newFollowState);
    };


    const handleCopyLink = async () => {
        try {
            // Get the current URL and add comment ID as hash
            const currentUrl = window.location.href;
            const commentUrl = `${currentUrl}#comment-${Date.now()}`; // Using timestamp as placeholder for comment ID

            await navigator.clipboard.writeText(commentUrl);
            console.log('Link copied to clipboard:', commentUrl);
            onCopyLink();
        } catch (err) {
            console.error('Failed to copy link:', err);
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = window.location.href;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            console.log('Link copied to clipboard (fallback)');
            onCopyLink();
        }
    };

    const menuItems = [
        {
            text: 'Mark as unread',
            action: () => {
                console.log('Mark as unread clicked');
                onMarkUnread();
            },
            showCheckbox: false,
            showTick: false,
        },
        {
            text: isFollowing ? 'Unfollow thread' : 'Follow thread',
            action: handleFollowThread,
            showCheckbox: false,
            checked: isFollowing,
            showTick: isFollowing,
        },
        {
            text: 'Pin',
            action: () => {
                console.log('Pin clicked');
                onPin();
            },
            showCheckbox: false,
            showTick: false,
        },
        {
            text: 'Copy link',
            action: handleCopyLink,
            showCheckbox: false,
            showTick: false,
        },
        {
            text: 'Delete',
            action: () => {
                console.log('Delete clicked');
                onDelete();
            },
            showCheckbox: false,
            showTick: false,
        },
    ];

    if (!open || !anchorEl) return null;

    const rect = anchorEl.getBoundingClientRect();
    const menuStyle = {
        position: 'fixed' as const,
        top: rect.bottom + 5,
        right: window.innerWidth - rect.right - 200,
        zIndex: 99999,
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
        border: '1px solid #E0E0E0',
        minWidth: '180px',
        padding: '4px 0',
        pointerEvents: 'auto' as const,
    };

    return (
        <Box
            sx={menuStyle}
            onClick={(event) => {
                console.log('Menu container clicked');
                event.stopPropagation();
            }}
        >
            {menuItems.map((item, index) => (
                <Box
                    key={index}
                    onClick={(event) => {
                        console.log('CLICK DETECTED on:', item.text);
                        event.preventDefault();
                        event.stopPropagation();
                        console.log('Menu item clicked:', item.text);
                        try {
                            item.action();
                            console.log('Action executed successfully for:', item.text);
                        } catch (error) {
                            console.error('Error executing action for:', item.text, error);
                        }
                        // Don't close the menu - let it stay open
                    }}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: '#333',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease',
                        '&:hover': {
                            backgroundColor: '#F5F5F5',
                        },
                        '&:active': {
                            backgroundColor: '#E0E0E0',
                        },
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                        <Typography sx={{ fontSize: '14px', fontWeight: 400, color: '#333' }}>
                            {item.text}
                        </Typography>
                    </Box>
                    {item.showTick && (
                        <Box
                            sx={{
                                width: '16px',
                                height: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#5DCCBF',
                                fontSize: '12px',
                                fontWeight: 'bold',
                            }}
                        >
                            ✓
                        </Box>
                    )}
                </Box>
            ))}
        </Box>
    );
};

export default CommentContextMenu;
