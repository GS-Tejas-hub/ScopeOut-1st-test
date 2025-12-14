import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    IconButton,
    Collapse
} from "@mui/material";
import {
    ExpandMore,
    ExpandLess,
    CheckCircle,
    AutoAwesome,
    Schedule
} from '@mui/icons-material';

export interface ThinkingStep {
    id: string;
    title: string;
    content: string;
    status: 'thinking' | 'completed';
    estimatedTime?: string;
    actualTime?: string;
    startTime?: number;
}

export type ThinkingState = 'thinking' | 'writing' | 'completed';

export interface ThinkingProcessProps {
    content?: string; // The thinking content to display
    onComplete?: () => void;
    autoStart?: boolean;
    showProgress?: boolean;
    autoComplete?: boolean; // New prop to control auto-completion
    thinkingState?: ThinkingState; // New prop to control the overall thinking state
    estimatedTime?: string; // Estimated time for the thinking process
    actualTime?: string; // Actual time taken (when completed)
}

const ThinkingProcess: React.FC<ThinkingProcessProps> = ({
    content = "Analyzing your request and preparing an appropriate response...",
    onComplete,
    autoStart = true,
    showProgress = true,
    autoComplete = true,
    thinkingState = 'thinking',
    estimatedTime = '2 minutes',
    actualTime
}) => {
    const [isExpanded, setIsExpanded] = useState(true); // Always expanded by default
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isRunning, setIsRunning] = useState(false); // Start as false, will be set true in effect
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(0);
    const [finalTime, setFinalTime] = useState<string | null>(null);
    const hasStartedRef = useRef(false);

    // Timer effect - runs while thinking
    useEffect(() => {
        if (thinkingState === 'thinking' || thinkingState === 'writing') {
            // Start timer when thinking begins (only once)
            if (!hasStartedRef.current) {
                startTimeRef.current = Date.now();
                hasStartedRef.current = true;
                setIsRunning(true);
                setFinalTime(null);
                setElapsedTime(0);
            }

            // Update elapsed time every 100ms
            intervalRef.current = setInterval(() => {
                const now = Date.now();
                const elapsed = now - startTimeRef.current;
                setElapsedTime(elapsed);
            }, 100);
        } else if (thinkingState === 'completed') {
            // Thinking completed - stop timer and save final time
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }

            if (isRunning || hasStartedRef.current) {
                setIsRunning(false);

                // Calculate final time
                const endTime = Date.now();
                const totalMs = startTimeRef.current > 0 ? endTime - startTimeRef.current : elapsedTime;
                const totalSeconds = Math.max(1, Math.floor(totalMs / 1000)); // At least 1 second

                if (totalSeconds < 60) {
                    setFinalTime(`${totalSeconds} seconds`);
                } else {
                    const mins = Math.floor(totalSeconds / 60);
                    const secs = totalSeconds % 60;
                    setFinalTime(`${mins} minute${mins > 1 ? 's' : ''} ${secs} seconds`);
                }
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [thinkingState, isRunning, elapsedTime]);

    const formatTime = (milliseconds: number): string => {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const getStatusIcon = () => {
        switch (thinkingState) {
            case 'thinking':
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
            case 'writing':
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
            case 'completed':
                return <CheckCircle sx={{ color: '#2B776E', fontSize: 20 }} />;
            default:
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
        }
    };

    const getStatusText = () => {
        switch (thinkingState) {
            case 'thinking':
                return `${formatTime(elapsedTime)} Estimated time: ${estimatedTime}`;
            case 'writing':
                return `${formatTime(elapsedTime)} Writing response...`;
            case 'completed':
                return `Completed in: ${finalTime || actualTime || formatTime(elapsedTime)}`;
            default:
                return `${formatTime(elapsedTime)} Estimated time: ${estimatedTime}`;
        }
    };

    const getTitle = () => {
        switch (thinkingState) {
            case 'thinking':
                return 'Thinking...';
            case 'writing':
                return 'Thinking';
            case 'completed':
                return 'Thinking';
            default:
                return 'Thinking...';
        }
    };

    return (
        <Card sx={{
            width: '100%',
            maxWidth: '500px',
            border: '1px solid #E0E0E0',
            borderRadius: '12px',
            backgroundColor: '#FFFFFF',
            boxShadow: 'none',
        }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                {/* Card Header */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 0.5
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getStatusIcon()}
                        <Typography variant="subtitle2" sx={{
                            fontWeight: 700,
                            color: '#333',
                            fontFamily: 'Space Grotesk, sans-serif',
                            fontSize: '1rem'
                        }}>
                            {getTitle()}
                        </Typography>
                    </Box>
                    <IconButton
                        size="small"
                        onClick={() => setIsExpanded(!isExpanded)}
                        sx={{ p: 0.5 }}
                    >
                        {isExpanded ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                </Box>

                {/* Time Display */}
                <Typography variant="body2" sx={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    color: '#9DA1A4',
                    mb: 1
                }}>
                    {getStatusText()}
                </Typography>

                {/* Expandable Content */}
                <Collapse in={isExpanded}>
                    <Box sx={{
                        position: 'relative',
                        pt: 1.5,
                        borderTop: '1px solid #E0E0E0'
                    }}>
                        {/* Green accent line */}
                        <Box sx={{
                            position: 'absolute',
                            left: 0,
                            top: 12,
                            bottom: 0,
                            width: '3px',
                            backgroundColor: '#2B776E',
                            borderRadius: '2px'
                        }} />
                        <Typography variant="body2" sx={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.875rem',
                            fontWeight: 400,
                            color: '#666',
                            lineHeight: 1.6,
                            pl: 2
                        }}>
                            {content}
                        </Typography>
                    </Box>
                </Collapse>
            </CardContent>
        </Card>
    );
};

export default ThinkingProcess;
