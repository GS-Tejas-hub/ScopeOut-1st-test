import React, { useState, useCallback } from 'react';
import { Box, Typography, Button, TextField, Paper, Chip, IconButton } from '@mui/material';
import { PlayArrow, Stop, Refresh, Settings } from '@mui/icons-material';
import { useUser } from '../../../context/UserContext';
import { aiService } from '../../../lib/aiService';

interface AgenticAIProps {
    onAction: (action: string, context: any) => void;
    selectedElement?: any;
    canvasState?: any;
}

const AgenticAI: React.FC<AgenticAIProps> = ({ onAction, selectedElement, canvasState }) => {
    const { aiContext, setAiContext } = useUser();
    const [isRunning, setIsRunning] = useState(false);
    const [currentAction, setCurrentAction] = useState('');
    const [actionHistory, setActionHistory] = useState<string[]>([]);
    const [prompt, setPrompt] = useState('');

    const handleStartAgentic = useCallback(async () => {
        if (!prompt.trim()) return;

        setIsRunning(true);
        setCurrentAction('Analyzing canvas and selected elements...');

        try {
            const actionResult = await aiService.generateAgenticAction(prompt, {
                selectedElement,
                canvasState,
                mode: 'agentic',
                prompt: prompt.trim()
            });

            setCurrentAction(actionResult.description);

            // Execute the action
            onAction(actionResult.action, {
                element: selectedElement,
                context: aiContext,
                prompt: prompt.trim(),
                modifications: actionResult.modifications
            });

            setActionHistory(prev => [...prev, actionResult.description]);
            setPrompt('');
        } catch (error) {
            console.error('Agentic action error:', error);
            setCurrentAction('Error: Failed to generate action. Please try again.');
        } finally {
            setIsRunning(false);
        }
    }, [prompt, selectedElement, aiContext, canvasState, onAction]);

    const handleStopAgentic = useCallback(() => {
        setIsRunning(false);
        setCurrentAction('');
    }, []);

    const handleRefresh = useCallback(() => {
        setActionHistory([]);
        setCurrentAction('');
        setPrompt('');
    }, []);

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleStartAgentic();
        }
    };

    return (
        <Box sx={{
            height: "65%",
            py: 2,
            px: 3,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 2
        }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" sx={{
                    fontWeight: 600,
                    color: '#2B776E',
                    fontFamily: "Space Grotesk, sans-serif"
                }}>
                    Agentic AI
                </Typography>
                <Chip
                    label={isRunning ? 'Running' : 'Ready'}
                    color={isRunning ? 'success' : 'default'}
                    size="small"
                    sx={{
                        backgroundColor: isRunning ? '#4caf50' : '#f5f5f5',
                        color: isRunning ? 'white' : '#666',
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.75rem"
                    }}
                />
            </Box>

            {/* Context Information */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{
                    mb: 1,
                    color: '#666',
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: 500
                }}>
                    Current Context:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {selectedElement && (
                        <Chip
                            label={`Selected: ${selectedElement.type || 'Element'}`}
                            size="small"
                            sx={{
                                backgroundColor: '#2B776E',
                                color: 'white',
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.75rem"
                            }}
                        />
                    )}
                    <Chip
                        label={`Mode: ${aiContext.mode}`}
                        size="small"
                        variant="outlined"
                        sx={{
                            borderColor: '#e0e0e0',
                            color: '#666',
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.75rem"
                        }}
                    />
                    <Chip
                        label={`Elements: ${canvasState?.nodes?.length || 0}`}
                        size="small"
                        variant="outlined"
                        sx={{
                            borderColor: '#e0e0e0',
                            color: '#666',
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.75rem"
                        }}
                    />
                </Box>
            </Box>

            {/* Prompt Input */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{
                    mb: 1,
                    color: '#666',
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: 500
                }}>
                    What would you like me to do?
                </Typography>
                <TextField
                    fullWidth
                    multiline
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Describe what you want me to do with the selected element or canvas..."
                    disabled={isRunning}
                    sx={{
                        '& .MuiOutlinedInput-root': {
                            backgroundColor: '#fff',
                            borderRadius: '8px',
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.875rem",
                            '& fieldset': {
                                borderColor: '#e0e0e0',
                            },
                            '&:hover fieldset': {
                                borderColor: '#2B776E',
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: '#2B776E',
                            },
                        },
                        '& .MuiInputBase-input': {
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.875rem",
                        }
                    }}
                />
            </Box>

            {/* Action Controls */}
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <Button
                    variant="contained"
                    startIcon={<PlayArrow />}
                    onClick={handleStartAgentic}
                    disabled={isRunning || !prompt.trim()}
                    sx={{
                        backgroundColor: '#2B776E',
                        '&:hover': { backgroundColor: '#24685F' },
                        textTransform: 'none',
                        fontFamily: "Space Grotesk, sans-serif",
                        fontWeight: 500,
                        borderRadius: '8px',
                        px: 3,
                        py: 1
                    }}
                >
                    Start Agentic
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<Stop />}
                    onClick={handleStopAgentic}
                    disabled={!isRunning}
                    sx={{
                        textTransform: 'none',
                        fontFamily: "Space Grotesk, sans-serif",
                        fontWeight: 500,
                        borderRadius: '8px',
                        borderColor: '#e0e0e0',
                        color: '#666',
                        px: 3,
                        py: 1
                    }}
                >
                    Stop
                </Button>
                <IconButton
                    onClick={handleRefresh}
                    size="small"
                    sx={{
                        border: '1px solid #e0e0e0',
                        color: '#666',
                        '&:hover': {
                            backgroundColor: '#f5f5f5'
                        }
                    }}
                >
                    <Refresh />
                </IconButton>
                <IconButton
                    size="small"
                    sx={{
                        border: '1px solid #e0e0e0',
                        color: '#666',
                        '&:hover': {
                            backgroundColor: '#f5f5f5'
                        }
                    }}
                >
                    <Settings />
                </IconButton>
            </Box>

            {/* Current Action Status */}
            {currentAction && (
                <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" sx={{
                        mb: 1,
                        color: '#666',
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.875rem",
                        fontWeight: 500
                    }}>
                        Current Action:
                    </Typography>
                    <Paper
                        sx={{
                            p: 2,
                            backgroundColor: '#fff',
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px',
                            boxShadow: 'none'
                        }}
                    >
                        <Typography variant="body2" sx={{
                            fontStyle: 'italic',
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.875rem",
                            color: '#333',
                            lineHeight: 1.5
                        }}>
                            {currentAction}
                        </Typography>
                    </Paper>
                </Box>
            )}

            {/* Action History */}
            {actionHistory.length > 0 && (
                <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                    <Typography variant="subtitle2" sx={{
                        mb: 1,
                        color: '#666',
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.875rem",
                        fontWeight: 500
                    }}>
                        Action History:
                    </Typography>
                    <Box sx={{ maxHeight: 150, overflowY: 'auto' }}>
                        {actionHistory.map((action, index) => (
                            <Paper
                                key={index}
                                sx={{
                                    p: 1.5,
                                    mb: 1,
                                    backgroundColor: '#fff',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: '8px',
                                    boxShadow: 'none'
                                }}
                            >
                                <Typography variant="body2" sx={{
                                    fontSize: '0.875rem',
                                    fontFamily: "Inter, sans-serif",
                                    color: '#333',
                                    lineHeight: 1.4
                                }}>
                                    {action}
                                </Typography>
                            </Paper>
                        ))}
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default AgenticAI;
