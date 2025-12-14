import { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    IconButton,
    Collapse,
    Button,
    Chip
} from "@mui/material";
import {
    ExpandMore,
    ExpandLess,
    CheckCircle,
    AutoAwesome,
    PlayArrow,
    Refresh
} from '@mui/icons-material';

export interface PlanStep {
    step: number;
    title: string;
    description: string;
}

export interface PlanData {
    summary?: string;
    steps?: PlanStep[];
}

export type PlanState = 'planning' | 'completed' | 'idle';

export interface PlanProcessProps {
    plan?: PlanData;
    planState?: PlanState;
    onRun?: () => void;
    onRegenerate?: () => void;
    showActions?: boolean;
}

const PlanProcess: React.FC<PlanProcessProps> = ({
    plan,
    planState = 'planning',
    onRun,
    onRegenerate,
    showActions = true
}) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isRunning, setIsRunning] = useState(planState === 'planning');
    const [finalTime, setFinalTime] = useState<string | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(Date.now());

    // Timer effect
    useEffect(() => {
        if (planState === 'planning') {
            if (!isRunning) {
                startTimeRef.current = Date.now();
                setIsRunning(true);
                setFinalTime(null);
            }
            intervalRef.current = setInterval(() => {
                setElapsedTime(Date.now() - startTimeRef.current);
            }, 100);
        } else if (planState === 'completed' && isRunning) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
            setIsRunning(false);
            const totalSeconds = Math.floor((Date.now() - startTimeRef.current) / 1000);
            if (totalSeconds < 60) {
                setFinalTime(`${totalSeconds} seconds`);
            } else {
                const mins = Math.floor(totalSeconds / 60);
                const secs = totalSeconds % 60;
                setFinalTime(`${mins} minute${mins > 1 ? 's' : ''} ${secs} seconds`);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [planState, isRunning]);

    const formatTime = (milliseconds: number): string => {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const getStatusIcon = () => {
        if (planState === 'completed') {
            return <CheckCircle sx={{ color: '#2B776E', fontSize: 20 }} />;
        }
        return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
    };

    const getTitle = () => {
        if (planState === 'planning') {
            return 'Making plan...';
        }
        return 'Plan';
    };

    const getStatusText = () => {
        if (planState === 'planning') {
            return `${formatTime(elapsedTime)} Estimated time: 2 minutes`;
        }
        return `Completed in: ${finalTime || formatTime(elapsedTime)}`;
    };

    return (
        <Box sx={{ width: '100%', maxWidth: '500px' }}>
            {/* Planning status header - shown during planning */}
            {planState === 'planning' && (
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    mb: 1,
                    p: 1.5,
                    backgroundColor: '#f0f0f0',
                    borderRadius: '8px'
                }}>
                    <AutoAwesome sx={{ color: '#2B776E', fontSize: 18 }} />
                    <Typography sx={{
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        fontFamily: 'Space Grotesk, sans-serif',
                        color: '#333'
                    }}>
                        {getTitle()}
                    </Typography>
                </Box>
            )}

            {/* Time display during planning */}
            {planState === 'planning' && (
                <Typography variant="body2" sx={{
                    fontSize: '0.75rem',
                    color: '#9DA1A4',
                    mb: 1,
                    fontFamily: 'Inter, sans-serif'
                }}>
                    {getStatusText()}
                </Typography>
            )}

            {/* Plan Card - shown when plan exists */}
            {(planState === 'completed' || (plan && plan.steps && plan.steps.length > 0)) && (
                <Card sx={{
                    border: '2px solid #9B59B6',
                    borderRadius: '12px',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 4px 12px rgba(155, 89, 182, 0.15)',
                }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        {/* Header */}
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
                                    Plan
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

                        {/* Completed time */}
                        <Typography variant="body2" sx={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            color: '#9DA1A4',
                            mb: 1
                        }}>
                            {planState === 'completed' ? `Completed in: ${finalTime || '0 seconds'}` : getStatusText()}
                        </Typography>

                        {/* Expandable Content */}
                        <Collapse in={isExpanded}>
                            <Box sx={{ borderTop: '1px solid #E0E0E0', pt: 1.5 }}>
                                {/* Summary */}
                                {plan?.summary && (
                                    <Box sx={{
                                        position: 'relative',
                                        pl: 2,
                                        mb: 2
                                    }}>
                                        <Box sx={{
                                            position: 'absolute',
                                            left: 0,
                                            top: 0,
                                            bottom: 0,
                                            width: '3px',
                                            backgroundColor: '#2B776E',
                                            borderRadius: '2px'
                                        }} />
                                        <Typography sx={{
                                            fontSize: '0.875rem',
                                            color: '#333',
                                            fontFamily: 'Inter, sans-serif',
                                            fontWeight: 500
                                        }}>
                                            {plan.summary}
                                        </Typography>
                                    </Box>
                                )}

                                {/* Steps */}
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    {plan?.steps?.map((step) => (
                                        <Box key={step.step} sx={{ display: 'flex', gap: 1.5 }}>
                                            <Chip
                                                label={`Step ${step.step}`}
                                                size="small"
                                                sx={{
                                                    backgroundColor: '#F5A623',
                                                    color: '#333',
                                                    fontWeight: 600,
                                                    fontSize: '0.7rem',
                                                    height: '22px',
                                                    minWidth: '55px',
                                                    fontFamily: 'Space Grotesk, sans-serif'
                                                }}
                                            />
                                            <Box sx={{ flex: 1 }}>
                                                <Typography sx={{
                                                    fontSize: '0.8rem',
                                                    color: '#333',
                                                    fontFamily: 'Inter, sans-serif',
                                                    lineHeight: 1.4
                                                }}>
                                                    {step.description || step.title}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    ))}
                                </Box>

                                {/* Actions */}
                                {showActions && planState === 'completed' && (
                                    <Box sx={{
                                        mt: 2,
                                        pt: 2,
                                        borderTop: '1px solid #E0E0E0'
                                    }}>
                                        <Typography sx={{
                                            fontSize: '0.8rem',
                                            color: '#666',
                                            mb: 1.5,
                                            fontFamily: 'Inter, sans-serif'
                                        }}>
                                            I will run these actions
                                        </Typography>
                                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                            <Button
                                                variant="contained"
                                                size="small"
                                                startIcon={<PlayArrow />}
                                                onClick={onRun}
                                                sx={{
                                                    backgroundColor: '#2B776E',
                                                    color: 'white',
                                                    textTransform: 'none',
                                                    fontFamily: 'Space Grotesk, sans-serif',
                                                    fontWeight: 600,
                                                    px: 2,
                                                    '&:hover': {
                                                        backgroundColor: '#1D5C54'
                                                    }
                                                }}
                                            >
                                                Run
                                            </Button>
                                            <IconButton
                                                size="small"
                                                onClick={onRegenerate}
                                                sx={{
                                                    color: '#666',
                                                    '&:hover': {
                                                        color: '#2B776E'
                                                    }
                                                }}
                                            >
                                                <Refresh />
                                            </IconButton>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        </Collapse>
                    </CardContent>
                </Card>
            )}
        </Box>
    );
};

export default PlanProcess;
