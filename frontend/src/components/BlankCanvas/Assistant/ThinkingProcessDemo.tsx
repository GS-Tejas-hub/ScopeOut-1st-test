import React, { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Paper,
    Container
} from "@mui/material";
import {
    PlayArrow,
    Refresh
} from '@mui/icons-material';
import ThinkingProcess, { ThinkingStep } from './ThinkingProcess';

const ThinkingProcessDemo: React.FC = () => {
    const [isRunning, setIsRunning] = useState(false);
    const [key, setKey] = useState(0);
    const [thinkingState, setThinkingState] = useState<'thinking' | 'writing' | 'completed'>('thinking');

    const sampleContent = 'The user wants me to generate a complete UI design for a food delivery app. This requires creating multiple screens including home page, restaurant listings, search functionality, category filters, restaurant detail pages, cart, and order tracking. Since they want either an image or HTML/CSS layout, I\'ll use the Code agent to create a comprehensive HTML/CSS implementation that demonstrates all the required screens with modern UI/UX principles, mobile-responsive design, and visually appealing elements. This will be more interactive and detailed than a static image.';

    const handleStart = () => {
        setIsRunning(true);
        setThinkingState('thinking');
        setKey(prev => prev + 1); // Force re-render to restart the component

        // Simulate progression through states
        setTimeout(() => {
            setThinkingState('writing');
        }, 8000);

        setTimeout(() => {
            setThinkingState('completed');
            setIsRunning(false);
        }, 15000);
    };

    const handleComplete = () => {
        setIsRunning(false);
        setThinkingState('completed');
    };

    const handleReset = () => {
        setIsRunning(false);
        setThinkingState('thinking');
        setKey(prev => prev + 1);
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper sx={{ p: 4, backgroundColor: '#F8F9FA', borderRadius: 2 }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Typography variant="h4" sx={{
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontWeight: 700,
                        color: '#333',
                        mb: 2
                    }}>
                        AI Thinking Process Demo
                    </Typography>
                    <Typography variant="body1" sx={{
                        fontFamily: 'Inter, sans-serif',
                        color: '#666',
                        mb: 3
                    }}>
                        Watch the AI think through a complex task step by step
                    </Typography>

                    <Box sx={{ mb: 3 }}>
                        <Typography variant="body2" sx={{
                            fontFamily: 'Inter, sans-serif',
                            color: '#2B776E',
                            fontWeight: 500,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            Current State: {thinkingState}
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                        <Button
                            variant="contained"
                            startIcon={<PlayArrow />}
                            onClick={handleStart}
                            disabled={isRunning}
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
                            Start Thinking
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

                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <ThinkingProcess
                        key={key}
                        content={sampleContent}
                        onComplete={handleComplete}
                        autoStart={isRunning}
                        showProgress={true}
                        autoComplete={true}
                        thinkingState={thinkingState}
                        estimatedTime="2 minutes"
                    />
                </Box>
            </Paper>
        </Container>
    );
};

export default ThinkingProcessDemo;
