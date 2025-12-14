import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Switch,
    TextField,
    Avatar,
} from '@mui/material';
import { useUser } from '../../../context/UserContext';
import { getInitials } from '../../../utils/functions';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';
import NotificationsIcon from '@mui/icons-material/Notifications';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CommentContextMenu from './CommentContextMenu';

interface CommentDetailProps {
    position: { x: number; y: number }; // Position of the comment detail box
    pinPosition: { x: number; y: number }; // Position of the original comment pin
    comment: {
        id: string;
        text: string;
        author: {
            name: string;
            avatar?: string;
        };
        timestamp: string;
        replies?: {
            id: string;
            text: string;
            author: {
                name: string;
                avatar?: string;
            };
            timestamp: string;
        }[];
        isResolved?: boolean;
        isFollowingThread?: boolean;
        isPinned?: boolean;
        isUnread?: boolean;
        selectedColor?: string;
    };
    onClose: () => void;
    onReply: (reply: string) => void;
    onResolve: (resolved: boolean) => void;
    onMarkUnread?: () => void;
    onFollowThread?: (follow: boolean) => void;
    onPin?: () => void;
    onCopyLink?: () => void;
    onDelete?: () => void;
    onPositionChange?: (newPosition: { x: number; y: number }) => void;
    onDragStateChange?: (isDragging: boolean) => void;
    onColorChange?: (color: string) => void;
}

const CommentDetail: React.FC<CommentDetailProps> = ({
    position,
    pinPosition,
    comment,
    onClose,
    onReply,
    onResolve,
    onMarkUnread,
    onFollowThread,
    onPin,
    onCopyLink,
    onDelete,
    onPositionChange,
    onDragStateChange,
    onColorChange,
}) => {
    const { user } = useUser();
    const [reply, setReply] = useState('');
    const [userAvatarSrc, setUserAvatarSrc] = useState('');
    const [isResolved, setIsResolved] = useState(comment.isResolved || false);

    // Load user avatar image
    useEffect(() => {
        if (user?.avatar) {
            const img = new Image();
            img.src = user.avatar;
            img.onload = () => setUserAvatarSrc(user.avatar!);
            img.onerror = () => {
                console.log('User avatar failed to load:', user.avatar);
                setUserAvatarSrc('');
            };
        } else {
            setUserAvatarSrc('');
        }
    }, [user?.avatar]);

    // Helper function to get avatar source and initials for an author
    const getAvatarData = (author: { name: string; avatar?: string }) => {
        const isCurrentUser = author.name === "Current User" || author.name === (user?.fullName || "Current User");
        const avatarSrc = isCurrentUser ? userAvatarSrc : author.avatar;
        const displayName = isCurrentUser ? (user?.fullName || "User") : author.name;
        const initials = getInitials(displayName);

        return { avatarSrc, initials, displayName };
    };

    const [contextMenuAnchor, setContextMenuAnchor] = useState<HTMLElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [currentPosition, setCurrentPosition] = useState(position);
    const [selectedColor, setSelectedColor] = useState(comment.selectedColor || '#9E9E9E');
    const [isNotificationEnabled, setIsNotificationEnabled] = useState<boolean>(comment.isFollowingThread || true);
    const [toastOpen, setToastOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [showUndo, setShowUndo] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [emojiPickerPosition, setEmojiPickerPosition] = useState({ x: 0, y: 0 });
    const replyInputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (replyInputRef.current) {
            replyInputRef.current.focus();
        }
    }, []);

    // Drag functionality
    const handleMouseDown = useCallback((event: React.MouseEvent) => {
        // Only allow dragging from the header area
        const target = event.target as HTMLElement;
        if (target.closest('.comment-header') || target.closest('.comment-drag-handle')) {
            event.preventDefault();
            event.stopPropagation();

            setIsDragging(true);
            if (onDragStateChange) {
                onDragStateChange(true);
            }
            setDragStart({
                x: event.clientX - currentPosition.x,
                y: event.clientY - currentPosition.y
            });
        }
    }, [currentPosition]);

    const handleMouseMove = useCallback((event: MouseEvent) => {
        if (!isDragging) return;

        const newPosition = {
            x: event.clientX - dragStart.x,
            y: event.clientY - dragStart.y
        };

        setCurrentPosition(newPosition);
    }, [isDragging, dragStart]);

    const handleMouseUp = useCallback(() => {
        if (isDragging) {
            setIsDragging(false);
            if (onDragStateChange) {
                onDragStateChange(false);
            }
            if (onPositionChange) {
                onPositionChange(currentPosition);
            }
        }
    }, [isDragging, currentPosition, onPositionChange, onDragStateChange]);

    // Add global mouse event listeners when dragging
    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, handleMouseMove, handleMouseUp]);

    // Update current position when prop position changes (unless manually dragging)
    useEffect(() => {
        if (!isDragging) {
            setCurrentPosition(position);
        }
    }, [position, isDragging]);

    const handleReply = () => {
        if (reply.trim()) {
            onReply(reply.trim());
            setReply('');
        }
    };

    const handleKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleReply();
        } else if (event.key === 'Escape') {
            onClose();
        }
    };

    const handleResolveChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const resolved = event.target.checked;
        setIsResolved(resolved);
        onResolve(resolved);
    };

    const handleContextMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setContextMenuAnchor(event.currentTarget);
    };


    const handleMarkUnread = () => {
        if (onMarkUnread) {
            onMarkUnread();
        }
    };

    const handleFollowThread = (follow: boolean) => {
        if (onFollowThread) {
            onFollowThread(follow);
        }

        // Update notification state to sync with header bell
        setIsNotificationEnabled(follow);

        // Show toast message for follow thread action
        if (follow) {
            setToastMessage("You'll get notified about new replies in this thread");
            setShowUndo(false);
        } else {
            setToastMessage("You won't get notified about new replies in this thread");
            setShowUndo(true);
        }

        setToastOpen(true);
    };

    const handlePin = () => {
        if (onPin) {
            onPin();
        }
    };

    const handleCopyLink = () => {
        if (onCopyLink) {
            onCopyLink();
        }
    };

    const handleDelete = () => {
        if (onDelete) {
            onDelete();
        }
    };



    const handleColorChange = (color: string) => {
        setSelectedColor(color);
        if (onColorChange) {
            onColorChange(color);
        }
    };

    const handleNotificationToggle = () => {
        const newState = !isNotificationEnabled;
        setIsNotificationEnabled(newState);

        if (newState) {
            // Notification enabled
            setToastMessage("You'll get notified about new replies in this thread");
            setShowUndo(false);
        } else {
            // Notification disabled
            setToastMessage("You won't get notified about new replies in this thread");
            setShowUndo(true);
        }

        setToastOpen(true);

        // Update the follow thread state
        if (onFollowThread) {
            onFollowThread(newState);
        }
    };

    const handleUndo = () => {
        setIsNotificationEnabled(true);
        setToastOpen(false);
        if (onFollowThread) {
            onFollowThread(true);
        }
    };

    const handleEmojiClick = (event: React.MouseEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const pickerWidth = 200; // Max width of emoji picker
        const pickerHeight = 240; // Approximate height of emoji picker

        // Calculate position to keep picker within viewport
        let x = rect.left;
        let y = rect.bottom + 5;

        // Adjust horizontal position if it would go off the right edge
        if (x + pickerWidth > window.innerWidth) {
            x = window.innerWidth - pickerWidth - 10;
        }

        // Adjust vertical position if it would go off the bottom edge
        if (y + pickerHeight > window.innerHeight) {
            y = rect.top - pickerHeight - 5;
        }

        // Ensure it doesn't go off the left edge
        if (x < 10) {
            x = 10;
        }

        // Ensure it doesn't go off the top edge
        if (y < 10) {
            y = 10;
        }

        setEmojiPickerPosition({ x, y });
        setShowEmojiPicker(!showEmojiPicker);
    };


    // Auto-close toast after 3 seconds when no undo button
    useEffect(() => {
        if (toastOpen && !showUndo) {
            const timer = setTimeout(() => {
                setToastOpen(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [toastOpen, showUndo]);

    // Close emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showEmojiPicker) {
                const target = event.target as HTMLElement;
                if (!target.closest('.emoji-picker') && !target.closest('.emoji-button')) {
                    setShowEmojiPicker(false);
                }
            }
        };

        if (showEmojiPicker) {
            // Use a small delay to prevent immediate closing when clicking emoji
            const timer = setTimeout(() => {
                document.addEventListener('mousedown', handleClickOutside);
            }, 100);
            return () => {
                clearTimeout(timer);
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }
    }, [showEmojiPicker]);


    return (
        <>
            {/* Tethering line and pin dot */}
            <svg
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                    zIndex: 999,
                    overflow: 'visible',
                }}
            >
                {/* Smooth connecting line */}
                <line
                    x1={pinPosition.x + 16} // Center of original pin position (stays fixed)
                    y1={pinPosition.y + 16}
                    x2={currentPosition.x + 60} // Left edge of comment box
                    y2={currentPosition.y + 16} // Center height of comment box (approx 240px total height / 2)
                    stroke={selectedColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    style={{
                        transition: 'none',
                    }}
                />
            </svg>

            {/* Pin dot at original position (never moves) */}
            <Box
                sx={{
                    position: 'absolute',
                    left: pinPosition.x + 8, // Always at original position - center the 16px dot
                    top: pinPosition.y + 8,
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: selectedColor,
                    zIndex: 1001, // Above the line
                    pointerEvents: 'none',
                    transition: 'none',
                }}
            />

            {/* Comment detail box */}
            <Box
                ref={containerRef}
                data-comment-component
                onMouseDown={handleMouseDown}
                sx={{
                    position: 'absolute',
                    left: currentPosition.x + 60,
                    top: currentPosition.y - 100,
                    zIndex: isDragging ? 1002 : 1000, // Above the pin dot when dragging
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    // boxShadow: isDragging ? '0 8px 32px rgba(0, 0, 0, 0.2)' : '0 4px 16px rgba(0, 0, 0, 0.12)',
                    border: '1px solid #E5E5E5',
                    width: '320px',
                    maxWidth: '400px',
                    pointerEvents: 'auto',
                    overflow: 'hidden',
                    cursor: isDragging ? 'grabbing' : 'default',
                    // transform: isDragging ? 'scale(1.02)' : 'scale(1)',
                    transition: 'none',
                    opacity: isDragging ? 0.95 : 1,
                }}
            >
                {/* Header with resolve toggle, color dots, notification, and more */}
                <Box
                    className="comment-header"
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 16px 8px 16px',
                        borderBottom: '1px solid #F0F0F0',
                        cursor: 'grab',
                        '&:active': {
                            cursor: 'grabbing',
                        },
                    }}
                >
                    <Box sx={{ display: 'flex', gap: '12px' }}>
                        {/* Resolve toggle */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Switch
                                checked={isResolved}
                                onChange={handleResolveChange}
                                size="small"
                                sx={{
                                    '& .MuiSwitch-switchBase': {
                                        color: '#fff',
                                        '&.Mui-checked': {
                                            color: '#fff',
                                            '& + .MuiSwitch-track': {
                                                backgroundColor: '#5DCCBF',
                                            },
                                        },
                                    },
                                    '& .MuiSwitch-track': {
                                        backgroundColor: '#D0D0D0',
                                        opacity: 1,
                                    },
                                    '& .MuiSwitch-thumb': {
                                        width: '16px',
                                        height: '16px',
                                    },
                                }}
                            />
                            <Typography sx={{ fontSize: '16px', fontWeight: 500, color: '#4A4A4A' }}>
                                Resolve
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {/* Color dots */}
                        <Box sx={{ display: 'flex', gap: '4px' }}>
                            {['#9E9E9E', '#4CAF50', '#D32F2F', '#2196F3', '#000000'].map((color, index) => (
                                <Box
                                    key={index}
                                    onClick={() => handleColorChange(color)}
                                    sx={{
                                        width: selectedColor === color ? '14px' : '12px',
                                        height: selectedColor === color ? '14px' : '12px',
                                        borderRadius: '50%',
                                        backgroundColor: selectedColor === color ? 'white' : color,
                                        border: selectedColor === color ? `1px solid ${color}` : (color === '#000000' ? '1px solid #ccc' : 'none'),
                                        cursor: 'pointer',
                                        opacity: 1,
                                        position: 'relative',
                                        '&::before': selectedColor === color ? {
                                            content: '""',
                                            position: 'absolute',
                                            top: '2px',
                                            left: '2px',
                                            right: '2px',
                                            bottom: '2px',
                                            borderRadius: '50%',
                                            backgroundColor: color,
                                        } : {},
                                        '&:hover': {
                                            opacity: 0.8,
                                        },
                                    }}
                                />
                            ))}
                        </Box>
                        <IconButton
                            size="small"
                            onClick={handleNotificationToggle}
                            sx={{
                                padding: '4px',
                                color: '#999',
                                '&:hover': {
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                },
                            }}
                        >
                            {isNotificationEnabled ? (
                                <NotificationsIcon sx={{ fontSize: '16px' }} />
                            ) : (
                                <NotificationsOffIcon sx={{ fontSize: '16px' }} />
                            )}
                        </IconButton>
                        <IconButton
                            size="small"
                            onClick={handleContextMenuOpen}
                            sx={{
                                padding: '4px',
                                color: '#999',
                                '&:hover': {
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                },
                            }}
                        >
                            <MoreVertIcon sx={{ fontSize: '16px' }} />
                        </IconButton>
                    </Box>
                </Box>

                {/* Comment content */}
                <Box sx={{ padding: '12px 16px' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', marginBottom: '8px' }}>
                        {(() => {
                            const { avatarSrc, initials } = getAvatarData(comment.author);
                            return (
                                <Avatar
                                    src={avatarSrc || undefined}
                                    sx={{
                                        width: '24px',
                                        height: '24px',
                                        marginRight: '8px',
                                        marginTop: '2px',
                                        bgcolor: avatarSrc ? 'transparent' : '#6366F1',
                                        color: 'white',
                                        fontSize: '10px',
                                        fontWeight: 'bold',
                                    }}
                                >
                                    {!avatarSrc && initials}
                                </Avatar>
                            );
                        })()}
                        <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: '#333',
                                        marginRight: '8px',
                                    }}
                                >
                                    {comment.author.name === "Current User" ? (user?.fullName || "Current User") : comment.author.name}
                                </Typography>
                                <Typography
                                    sx={{
                                        fontSize: '12px',
                                        color: '#666',
                                        marginLeft: 'auto',
                                    }}
                                >
                                    {comment.timestamp}
                                </Typography>
                            </Box>
                            <Typography
                                sx={{
                                    fontSize: '13px',
                                    color: '#333',
                                    lineHeight: '1.4',
                                    marginBottom: '8px',
                                }}
                            >
                                {comment.text}
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* Replies section */}
                {comment.replies && comment.replies.length > 0 && (
                    <Box sx={{ padding: '0 16px', borderTop: '1px solid #F0F0F0' }}>
                        {comment.replies.map((reply) => (
                            <Box key={reply.id} sx={{ padding: '12px 0', borderBottom: '1px solid #F8F8F8' }}>
                                <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                                    {(() => {
                                        const { avatarSrc, initials } = getAvatarData(reply.author);
                                        return (
                                            <Avatar
                                                src={avatarSrc || undefined}
                                                sx={{
                                                    width: '20px',
                                                    height: '20px',
                                                    marginRight: '8px',
                                                    marginTop: '2px',
                                                    bgcolor: avatarSrc ? 'transparent' : '#6366F1',
                                                    color: 'white',
                                                    fontSize: '9px',
                                                    fontWeight: 'bold',
                                                }}
                                            >
                                                {!avatarSrc && initials}
                                            </Avatar>
                                        );
                                    })()}
                                    <Box sx={{ flex: 1 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                                            <Typography
                                                sx={{
                                                    fontSize: '12px',
                                                    fontWeight: 600,
                                                    color: '#333',
                                                    marginRight: '8px',
                                                }}
                                            >
                                                {reply.author.name === "Current User" ? (user?.fullName || "Current User") : reply.author.name}
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    fontSize: '11px',
                                                    color: '#666',
                                                    marginLeft: 'auto',
                                                }}
                                            >
                                                {reply.timestamp}
                                            </Typography>
                                        </Box>
                                        <Typography
                                            sx={{
                                                fontSize: '12px',
                                                color: '#333',
                                                lineHeight: '1.4',
                                            }}
                                        >
                                            {reply.text}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                        ))}
                    </Box>
                )}

                {/* Reply input */}
                <Box sx={{ padding: '12px 16px', backgroundColor: '#FAFAFA' }}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            backgroundColor: 'white',
                            borderRadius: '8px',
                            border: '1px solid #E0E0E0',
                            padding: '8px 12px',
                            minHeight: '40px',
                        }}
                    >
                        <TextField
                            ref={replyInputRef}
                            value={reply}
                            onChange={(e) => setReply(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder="Leave a reply. Use @ to mention."
                            variant="standard"
                            multiline
                            maxRows={3}
                            sx={{
                                flex: 1,
                                '& .MuiInput-root': {
                                    '&:before': {
                                        borderBottom: 'none',
                                    },
                                    '&:after': {
                                        borderBottom: 'none',
                                    },
                                    '&:hover:not(.Mui-disabled):before': {
                                        borderBottom: 'none',
                                    },
                                },
                                '& .MuiInputBase-input': {
                                    padding: 0,
                                    fontSize: '13px',
                                    lineHeight: '1.4',
                                    color: '#333',
                                },
                                '& .MuiInputBase-input::placeholder': {
                                    color: '#999',
                                    opacity: 1,
                                },
                            }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '8px' }}>
                            <IconButton
                                size="small"
                                onClick={handleEmojiClick}
                                className="emoji-button"
                                sx={{
                                    padding: '4px',
                                    color: '#999',
                                    '&:hover': {
                                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                    },
                                }}
                            >
                                <EmojiEmotionsIcon sx={{ fontSize: '16px' }} />
                            </IconButton>
                            <IconButton
                                size="small"
                                onClick={handleReply}
                                disabled={!reply.trim()}
                                sx={{
                                    padding: '4px',
                                    color: reply.trim() ? '#1976d2' : '#ccc',
                                    '&:hover': {
                                        backgroundColor: 'rgba(25, 118, 210, 0.04)',
                                    },
                                }}
                            >
                                <SendIcon sx={{ fontSize: '16px' }} />
                            </IconButton>
                        </Box>
                    </Box>
                </Box>

                {/* Context Menu */}
                <CommentContextMenu
                    anchorEl={contextMenuAnchor}
                    open={Boolean(contextMenuAnchor)}
                    onMarkUnread={handleMarkUnread}
                    onFollowThread={handleFollowThread}
                    onPin={handlePin}
                    onCopyLink={handleCopyLink}
                    onDelete={handleDelete}
                    isFollowingThread={comment.isFollowingThread || false}
                />
            </Box>

            {/* Toast Notification */}
            {toastOpen && (
                <Box
                    sx={{
                        position: 'fixed',
                        bottom: '20px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 9999,
                        backgroundColor: '#333',
                        color: 'white',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        minWidth: '300px',
                        maxWidth: '400px',
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '16px',
                    }}
                >
                    <Typography sx={{ color: 'white', fontSize: '14px' }}>
                        {toastMessage}
                    </Typography>
                    {showUndo && (
                        <Typography
                            onClick={handleUndo}
                            sx={{
                                color: '#5DCCBF',
                                fontSize: '14px',
                                cursor: 'pointer',
                                fontWeight: 500,
                                '&:hover': {
                                    textDecoration: 'underline',
                                },
                            }}
                        >
                            Undo
                        </Typography>
                    )}
                </Box>
            )}

            {/* Emoji Picker */}
            {showEmojiPicker && (
                <Box
                    className="emoji-picker"
                    sx={{
                        position: 'fixed',
                        left: emojiPickerPosition.x,
                        top: emojiPickerPosition.y,
                        zIndex: 99999,
                        backgroundColor: 'white',
                        borderRadius: '8px',
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
                        border: '1px solid #E0E0E0',
                        padding: '8px',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(6, 1fr)',
                        gap: '4px',
                        maxWidth: '240px',
                        pointerEvents: 'auto',
                    }}
                >
                    {['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟'].map((emoji, index) => (
                        <Box
                            key={index}
                            onMouseDown={(event) => {
                                console.log('Emoji clicked:', emoji);
                                event.preventDefault();
                                event.stopPropagation();
                                setReply(prev => prev + emoji);
                                setShowEmojiPicker(false);
                                setTimeout(() => {
                                    if (replyInputRef.current) {
                                        replyInputRef.current.focus();
                                    }
                                }, 100);
                            }}
                            sx={{
                                width: '32px',
                                height: '32px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                borderRadius: '4px',
                                fontSize: '18px',
                                '&:hover': {
                                    backgroundColor: '#F5F5F5',
                                },
                            }}
                        >
                            {emoji}
                        </Box>
                    ))}
                </Box>
            )}
        </>
    );
};

export default CommentDetail;
