import React, { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Paper,
    Container,
    TextField,
    Chip,
    Alert
} from "@mui/material";
import {
    PlayArrow,
    Refresh,
    AutoAwesome,
    TaskAlt,
    Terminal,
    Assignment
} from '@mui/icons-material';
import AgenticThinkingProcess from './AgenticThinkingProcess';

const AgenticDemo: React.FC = () => {
    const [isRunning, setIsRunning] = useState(false);
    const [key, setKey] = useState(0);
    const [userRequest, setUserRequest] = useState('Create a React component for a user dashboard with charts and data tables');
    const [summary, setSummary] = useState('');

    const sampleRequests = [
        'Create a React component for a user dashboard with charts and data tables',
        'Build a complete e-commerce website with payment integration',
        'Generate a mobile app UI design for a food delivery service',
        'Set up a full-stack application with authentication and database',
        'Create a data visualization dashboard with real-time updates'
    ];

    const handleStart = () => {
        setIsRunning(true);
        setSummary('');
        setKey(prev => prev + 1);
    };

    const handleComplete = (finalSummary: string) => {
        setIsRunning(false);
        setSummary(finalSummary);
    };

    const handleReset = () => {
        setIsRunning(false);
        setSummary('');
        setKey(prev => prev + 1);
    };

    const handleRequestChange = (newRequest: string) => {
        setUserRequest(newRequest);
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Paper sx={{ p: 4, backgroundColor: '#F8F9FA', borderRadius: 2 }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Typography variant="h4" sx={{
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontWeight: 700,
                        color: '#333',
                        mb: 2
                    }}>
                        Agentic AI System Demo
                    </Typography>
                    <Typography variant="body1" sx={{
                        fontFamily: 'Inter, sans-serif',
                        color: '#666',
                        mb: 3
                    }}>
                        Experience how AI thinks, plans, and executes tasks in real-time
                    </Typography>

                    {/* Request Input */}
                    <Box sx={{ mb: 3 }}>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            value={userRequest}
                            onChange={(e) => handleRequestChange(e.target.value)}
                            placeholder="Describe what you want the AI to build or create..."
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'white',
                                    borderRadius: 2
                                }
                            }}
                        />
                    </Box>

                    {/* Sample Requests */}
                    <Box sx={{ mb: 3 }}>
                        <Typography variant="body2" sx={{
                            fontFamily: 'Inter, sans-serif',
                            color: '#666',
                            mb: 1
                        }}>
                            Try these sample requests:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
                            {sampleRequests.map((request, index) => (
                                <Chip
                                    key={index}
                                    label={request}
                                    size="small"
                                    onClick={() => handleRequestChange(request)}
                                    sx={{
                                        fontSize: '0.75rem',
                                        maxWidth: '200px',
                                        '& .MuiChip-label': {
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                        <Button
                            variant="contained"
                            startIcon={<PlayArrow />}
                            onClick={handleStart}
                            disabled={isRunning || !userRequest.trim()}
                            sx={{
                                backgroundColor: '#2B776E',
                                '&:hover': { backgroundColor: '#24685F' },
                                textTransform: 'none',
                                fontFamily: 'Space Grotesk, sans-serif',
                                fontWeight: 500,
                                px: 3,
                                py: 1
                            }}
                        >
                            Start Agentic AI
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<Refresh />}
                            onClick={handleReset}
                            sx={{
                                borderColor: '#2B776E',
                                color: '#2B776E',
                                '&:hover': {
                                    borderColor: '#24685F',
                                    backgroundColor: 'rgba(43, 119, 110, 0.04)'
                                },
                                textTransform: 'none',
                                fontFamily: 'Space Grotesk, sans-serif',
                                fontWeight: 500,
                                px: 3,
                                py: 1
                            }}
                        >
                            Reset
                        </Button>
                    </Box>
                </Box>

                {/* Agentic Process */}
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                    <AgenticThinkingProcess
                        key={key}
                        userRequest={userRequest}
                        onComplete={handleComplete}
                        autoStart={isRunning}
                        showProgress={true}
                    />
                </Box>

                {/* Summary */}
                {summary && (
                    <Alert
                        severity="success"
                        sx={{
                            mt: 2,
                            '& .MuiAlert-message': {
                                fontFamily: 'Inter, sans-serif'
                            }
                        }}
                    >
                        <Typography variant="body2" sx={{ fontFamily: 'Inter, sans-serif' }}>
                            <strong>Task Completed!</strong> {summary}
                        </Typography>
                    </Alert>
                )}

                {/* Features */}
                <Box sx={{ mt: 4 }}>
                    <Typography variant="h6" sx={{
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontWeight: 600,
                        color: '#333',
                        mb: 2,
                        textAlign: 'center'
                    }}>
                        What You'll See:
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 2 }}>
                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                            <AutoAwesome sx={{ color: '#2B776E', fontSize: 40, mb: 1 }} />
                            <Typography variant="subtitle2" sx={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, mb: 1 }}>
                                Thinking Process
                            </Typography>
                            <Typography variant="body2" sx={{ fontFamily: 'Inter, sans-serif', color: '#666' }}>
                                AI analyzes your request and breaks it down into actionable steps
                            </Typography>
                        </Paper>
                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                            <TaskAlt sx={{ color: '#2196F3', fontSize: 40, mb: 1 }} />
                            <Typography variant="subtitle2" sx={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, mb: 1 }}>
                                Action Planning
                            </Typography>
                            <Typography variant="body2" sx={{ fontFamily: 'Inter, sans-serif', color: '#666' }}>
                                Creates a detailed plan with specific steps and commands
                            </Typography>
                        </Paper>
                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                            <Terminal sx={{ color: '#FF9800', fontSize: 40, mb: 1 }} />
                            <Typography variant="subtitle2" sx={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, mb: 1 }}>
                                Live Execution
                            </Typography>
                            <Typography variant="body2" sx={{ fontFamily: 'Inter, sans-serif', color: '#666' }}>
                                Shows real-time command execution and output
                            </Typography>
                        </Paper>
                        <Paper sx={{ p: 2, textAlign: 'center' }}>
                            <Assignment sx={{ color: '#4CAF50', fontSize: 40, mb: 1 }} />
                            <Typography variant="subtitle2" sx={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, mb: 1 }}>
                                Final Summary
                            </Typography>
                            <Typography variant="body2" sx={{ fontFamily: 'Inter, sans-serif', color: '#666' }}>
                                Provides comprehensive summary of what was accomplished
                            </Typography>
                        </Paper>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

export default AgenticDemo;
