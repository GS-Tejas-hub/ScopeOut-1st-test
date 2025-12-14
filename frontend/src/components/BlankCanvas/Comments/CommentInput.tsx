import React, { useState, useRef, useEffect } from 'react';
import { Box, TextField, IconButton } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';

interface CommentInputProps {
    position: { x: number; y: number }; // Pin position
    onSend: (comment: string) => void;
    onCancel: () => void;
    placeholder?: string;
}

const CommentInput: React.FC<CommentInputProps> = ({
    position,
    onSend,
    onCancel,
    placeholder = "Add a comment. Use @ to mention."
}) => {
    const [comment, setComment] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    const handleSend = () => {
        if (comment.trim()) {
            onSend(comment.trim());
            setComment('');
        }
    };

    const handleKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        } else if (event.key === 'Escape') {
            onCancel();
        }
    };

    return (
        <Box
            data-comment-component
            sx={{
                position: 'absolute',
                left: position.x + 60, // Offset from pin position
                top: position.y - 10, // Center the input box with the pin
                zIndex: 1000,
                pointerEvents: 'auto',
            }}
        >
            {/* Comment input box - positioned with offset from pin */}
            <Box
                sx={{
                    position: 'relative',
                    backgroundColor: '#F8F8F8',
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    border: 'none',
                    minWidth: '320px',
                    maxWidth: '400px',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                }}
            >
                <TextField
                    ref={inputRef}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder={placeholder}
                    variant="standard"
                    maxRows={4}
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
                            padding: 0,
                            fontSize: '14px',
                            lineHeight: '1.4',
                        },
                        '& .MuiInputBase-input': {
                            padding: 0,
                            fontSize: '14px',
                            lineHeight: '1.4',
                            color: '#333',
                        },
                        '& .MuiInputBase-input::placeholder': {
                            color: '#666',
                            opacity: 1,
                        },
                    }}
                />

                {/* Icons container */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Send icon */}
                    <IconButton
                        size="small"
                        onClick={handleSend}
                        disabled={!comment.trim()}
                        sx={{
                            padding: '4px',
                            color: comment.trim() ? '#6A6E7B' : '#CCC',
                            '&:hover': {
                                backgroundColor: 'rgba(106, 110, 123, 0.1)',
                            },
                        }}
                    >
                        <SendIcon sx={{ fontSize: '16px' }} />
                    </IconButton>
                </Box>
            </Box>
        </Box>
    );
};

export default CommentInput;
