import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Box, Avatar } from '@mui/material';
import { useUser } from '../../../context/UserContext';
import { getInitials } from '../../../utils/functions';

interface CommentPinProps {
    position: { x: number; y: number };
    onClick: () => void;
    onPositionChange?: (newPosition: { x: number; y: number }) => void;
    avatarUrl?: string;
    userName?: string;
    commentCount?: number;
    onDragStateChange?: (isDragging: boolean) => void;
    isAttachedToComponent?: boolean;
    isResolved?: boolean;
    selectedColor?: string;
    hasNotification?: boolean;
}

const CommentPin: React.FC<CommentPinProps> = ({
    position,
    onClick,
    onPositionChange,
    avatarUrl,
    userName = "Md Tarvez Ansari",
    commentCount = 1,
    onDragStateChange,
    isAttachedToComponent = false,
    isResolved = false,
    selectedColor = '#D32F2F',
    hasNotification = false
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [currentPosition, setCurrentPosition] = useState(position);
    const [dragStartPosition, setDragStartPosition] = useState({ x: 0, y: 0 });
    const [wasDragged, setWasDragged] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Use user context to get avatar from top bar
    const { user } = useUser();
    console.log('CommentPin - User context:', user, 'userName prop:', userName);
    const [imageSrc, setImageSrc] = useState("");

    // Load avatar image like in TopBar
    useEffect(() => {
        if (user?.avatar) {
            const img = new Image();
            img.src = user.avatar;
            img.onload = () => setImageSrc(user.avatar!);
            img.onerror = () => {
                console.log('Avatar image failed to load:', user.avatar);
                setImageSrc(''); // Clear imageSrc if loading fails
            };
        } else {
            setImageSrc(''); // Clear imageSrc if no avatar
        }
    }, [user?.avatar]);

    const handleMouseDown = useCallback((event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();

        setIsDragging(true);
        setWasDragged(false); // Reset drag flag
        if (onDragStateChange) {
            onDragStateChange(true);
        }
        setDragStartPosition({ x: event.clientX, y: event.clientY }); // Track mouse start position
        setDragStart({
            x: event.clientX - currentPosition.x,
            y: event.clientY - currentPosition.y
        });
    }, [currentPosition, onDragStateChange]);

    const handleMouseMove = useCallback((event: MouseEvent) => {
        if (!isDragging) return;

        // Check if we've moved more than 5 pixels from start position
        const deltaX = Math.abs(event.clientX - dragStartPosition.x);
        const deltaY = Math.abs(event.clientY - dragStartPosition.y);
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        if (distance > 5) {
            setWasDragged(true); // Mark as dragged if moved more than 5px
        }

        // Calculate new position during drag - this is in screen coordinates
        const newPosition = {
            x: event.clientX - dragStart.x,
            y: event.clientY - dragStart.y
        };

        // Update visual position immediately
        setCurrentPosition(newPosition);
        
        // Notify parent of position change during drag
        // The parent will handle coordinate conversion
        if (onPositionChange) {
            onPositionChange(newPosition);
        }
    }, [isDragging, dragStart, dragStartPosition, onPositionChange]);

    const handleMouseUp = useCallback(() => {
        if (isDragging) {
            setIsDragging(false);
            if (onDragStateChange) {
                onDragStateChange(false);
            }
            // Final position change is handled in handleMouseMove
            // No need to send it again here
        }
    }, [isDragging, onDragStateChange]);

    // Add global mouse event listeners when dragging
    React.useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, handleMouseMove, handleMouseUp]);

    // Update current position when prop position changes
    React.useEffect(() => {
        setCurrentPosition(position);
    }, [position]);

    return (
        <Box
            ref={containerRef}
            data-comment-component
            onMouseDown={handleMouseDown}
            onClick={() => {
                if (!isDragging && !wasDragged) {
                    onClick();
                }
            }}
            sx={{
                position: 'absolute',
                left: currentPosition.x,
                top: currentPosition.y,
                zIndex: isDragging ? 1000 : 100,
                cursor: isDragging ? 'grabbing' : 'grab',
                display: 'flex',
                alignItems: 'center',
                pointerEvents: 'auto',
                // Remove transitions to make it sticky
                transform: isDragging ? 'scale(1.05)' : 'scale(1)',
                opacity: isDragging ? 0.9 : 1,
            }}
        >
            {/* Avatar with TopBar styling */}
            <Avatar
                src={imageSrc || avatarUrl || undefined}
                sx={{
                    bgcolor: imageSrc || avatarUrl ? 'transparent' : '#6366F1',
                    color: 'white',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    width: 32,
                    height: 32,
                    border: `2px solid ${selectedColor}`,
                    boxShadow: `0 2px 8px ${selectedColor}40`,
                    position: 'relative',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    ...(isAttachedToComponent && {
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: '-2px',
                            left: '-2px',
                            right: '-2px',
                            bottom: '-2px',
                            borderRadius: '50%',
                            border: `1px solid ${selectedColor}`,
                            opacity: 0.4,
                        }
                    })
                }}
            >
                {(() => {
                    const displayName = user?.fullName || (userName === "Current User" ? "User" : userName);
                    const initials = getInitials(displayName);
                    console.log('Avatar display - imageSrc:', imageSrc, 'avatarUrl:', avatarUrl, 'displayName:', displayName, 'initials:', initials);
                    return !imageSrc && !avatarUrl ? initials : null;
                })()}

                {/* Resolved checkmark overlay */}
                {isResolved && (
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '-4px',
                            right: '-4px',
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            backgroundColor: selectedColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '10px',
                            fontWeight: 'bold',
                            border: '2px solid white',
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                        }}
                    >
                        ✓
                    </Box>
                )}
            </Avatar>

            {/* Comment count badge (if more than 1 comment) */}
            {commentCount > 1 && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        backgroundColor: '#1976d2',
                        color: 'white',
                        borderRadius: '50%',
                        width: '16px',
                        height: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        border: '2px solid white',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                    }}
                >
                    {commentCount}
                </Box>
            )}

            {/* Notification indicator */}
            {hasNotification && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '-2px',
                        left: '-2px',
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: '#ff4444',
                        border: '2px solid white',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                        animation: 'pulse 2s infinite',
                        '@keyframes pulse': {
                            '0%': {
                                transform: 'scale(1)',
                                opacity: 1,
                            },
                            '50%': {
                                transform: 'scale(1.1)',
                                opacity: 0.7,
                            },
                            '100%': {
                                transform: 'scale(1)',
                                opacity: 1,
                            },
                        },
                    }}
                />
            )}
        </Box>
    );
};

export default CommentPin;
