import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import { useUser } from '../../../context/UserContext';
import { getInitials } from '../../../utils/functions';

interface CommentHoverProps {
    position: { x: number; y: number };
    onClick: () => void;
    onPositionChange?: (newPosition: { x: number; y: number }) => void;
    comment: {
        id: string;
        text: string;
        author: {
            name: string;
            avatar?: string;
        };
        timestamp: string;
    };
}

const CommentHover: React.FC<CommentHoverProps> = ({
    position,
    onClick,
    onPositionChange,
    comment
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [currentPosition, setCurrentPosition] = useState(position);
    const containerRef = useRef<HTMLDivElement>(null);
    
    // Use user context to get avatar from top bar
    const { user } = useUser();
    const [imageSrc, setImageSrc] = useState("");

    // Load avatar image like in TopBar
    useEffect(() => {
        if (user?.avatar) {
            const img = new Image();
            img.src = user.avatar;
            img.onload = () => setImageSrc(user.avatar!);
        }
    }, [user?.avatar]);

    const handleMouseDown = useCallback((event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();

        setIsDragging(true);
        setDragStart({
            x: event.clientX - currentPosition.x,
            y: event.clientY - currentPosition.y
        });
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
            if (onPositionChange) {
                onPositionChange(currentPosition);
            }
        }
    }, [isDragging, currentPosition, onPositionChange]);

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

    // Update current position when prop position changes
    useEffect(() => {
        setCurrentPosition(position);
    }, [position]);

    return (
        <Box
            ref={containerRef}
            data-comment-component
            onMouseDown={handleMouseDown}
            onClick={(e) => {
                if (!isDragging) {
                    onClick();
                }
            }}
            sx={{
                position: 'absolute',
                left: currentPosition.x + 40, // Offset from the pin position to avoid overlap
                top: currentPosition.y - 10, // Slight vertical adjustment
                zIndex: isDragging ? 1001 : 1000,
                cursor: isDragging ? 'grabbing' : 'grab',
                pointerEvents: 'auto',
                // Remove transitions to prevent position jumping
                transform: isDragging ? 'scale(1.02)' : 'scale(1)',
                opacity: isDragging ? 0.9 : 1,
            }}
        >
            {/* Comment preview bubble - no duplicate avatar pin */}
            <Box
                sx={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #E0E0E0',
                    padding: '12px 16px',
                    maxWidth: '280px',
                    position: 'relative',
                    // Arrow pointing back to the avatar pin
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: '-8px',
                        top: '20px',
                        width: '0',
                        height: '0',
                        borderTop: '8px solid transparent',
                        borderBottom: '8px solid transparent',
                        borderRight: '8px solid white',
                        filter: 'drop-shadow(-1px 0 1px rgba(0, 0, 0, 0.1))',
                    },
                }}
            >
                {/* Header with avatar, name and timestamp */}
                <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                    <Avatar 
                        src={imageSrc || comment.author.avatar || ""} 
                        sx={{ 
                            bgcolor: '#E0E0E0', 
                            color: 'black',
                            width: 20, 
                            height: 20, 
                            fontSize: '10px',
                            marginRight: '8px',
                        }}
                    >
                        {!imageSrc && !comment.author.avatar && getInitials(user?.fullName || comment.author.name)}
                    </Avatar>
                    <Typography
                        sx={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: '#333',
                            marginRight: '8px',
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {comment.author.name}
                    </Typography>
                    <Typography
                        sx={{
                            fontSize: '12px',
                            color: '#666',
                            flexShrink: 0,
                        }}
                    >
                        {comment.timestamp}
                    </Typography>
                </Box>

                {/* Comment text */}
                <Typography
                    sx={{
                        fontSize: '13px',
                        color: '#333',
                        lineHeight: '1.4',
                        wordBreak: 'break-word',
                    }}
                >
                    {comment.text}
                </Typography>
            </Box>
        </Box>
    );
};

export default CommentHover;
