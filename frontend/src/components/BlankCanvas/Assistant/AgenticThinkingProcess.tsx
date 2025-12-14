import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    IconButton,
    Collapse,
    LinearProgress,
    Fade,
    Chip,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Divider,
    Paper
} from "@mui/material";
import {
    ExpandMore,
    ExpandLess,
    CheckCircle,
    AutoAwesome,
    Schedule,
    PlayArrow,
    Build,
    Code,
    Terminal,
    Assignment,
    TaskAlt
} from '@mui/icons-material';

export interface AgenticStep {
    id: string;
    title: string;
    content: string;
    status: 'pending' | 'thinking' | 'executing' | 'completed' | 'error';
    type: 'thinking' | 'planning' | 'execution' | 'summary';
    estimatedTime?: string;
    actualTime?: string;
    startTime?: number;
    output?: string;
    commands?: string[];
    progress?: number;
}

export interface AgenticThinkingProcessProps {
    userRequest: string;
    onComplete?: (summary: string) => void;
    autoStart?: boolean;
    showProgress?: boolean;
}

const AgenticThinkingProcess: React.FC<AgenticThinkingProcessProps> = ({
    userRequest,
    onComplete,
    autoStart = true,
    showProgress = true
}) => {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isRunning, setIsRunning] = useState(autoStart);
    const [steps, setSteps] = useState<AgenticStep[]>([]);
    const [currentOutput, setCurrentOutput] = useState('');
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(Date.now());

    // Initialize steps based on user request
    useEffect(() => {
        const generateSteps = (): AgenticStep[] => {
            const lowerRequest = userRequest.toLowerCase();

            if (lowerRequest.includes('build') || lowerRequest.includes('create') || lowerRequest.includes('generate')) {
                return [
                    {
                        id: 'thinking',
                        title: 'Analyzing Request',
                        content: `Understanding your request: "${userRequest}". I need to break this down into actionable steps and determine the best approach to deliver what you need.`,
                        status: 'thinking',
                        type: 'thinking',
                        estimatedTime: '30 seconds'
                    },
                    {
                        id: 'planning',
                        title: 'Creating Action Plan',
                        content: 'Based on your request, I\'ll create a structured plan with specific steps to accomplish your goal efficiently.',
                        status: 'pending',
                        type: 'planning',
                        estimatedTime: '1 minute'
                    },
                    {
                        id: 'execution',
                        title: 'Executing Plan',
                        content: 'Now I\'ll execute the plan step by step, running necessary commands and creating the required files.',
                        status: 'pending',
                        type: 'execution',
                        estimatedTime: '3 minutes',
                        commands: ['npm install', 'npm run build', 'git add .', 'git commit -m "Initial implementation"']
                    },
                    {
                        id: 'summary',
                        title: 'Final Summary',
                        content: 'Providing a comprehensive summary of what was accomplished and any next steps.',
                        status: 'pending',
                        type: 'summary',
                        estimatedTime: '30 seconds'
                    }
                ];
            }

            return [
                {
                    id: 'thinking',
                    title: 'Processing Request',
                    content: `Analyzing your request: "${userRequest}". Understanding the context and determining the best approach to help you.`,
                    status: 'thinking',
                    type: 'thinking',
                    estimatedTime: '30 seconds'
                },
                {
                    id: 'planning',
                    title: 'Planning Response',
                    content: 'Creating a structured approach to address your request effectively.',
                    status: 'pending',
                    type: 'planning',
                    estimatedTime: '1 minute'
                },
                {
                    id: 'execution',
                    title: 'Generating Response',
                    content: 'Preparing a comprehensive response based on your requirements.',
                    status: 'pending',
                    type: 'execution',
                    estimatedTime: '2 minutes'
                },
                {
                    id: 'summary',
                    title: 'Final Summary',
                    content: 'Summarizing the key points and providing actionable next steps.',
                    status: 'pending',
                    type: 'summary',
                    estimatedTime: '30 seconds'
                }
            ];
        };

        setSteps(generateSteps());
        setExpandedCards(new Set(generateSteps().map(step => step.id)));
    }, [userRequest]);

    // Timer effect
    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setElapsedTime(Date.now() - startTimeRef.current);
            }, 100);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning]);

    // Auto-progress through steps
    useEffect(() => {
        if (!autoStart || !isRunning || steps.length === 0) return;

        const progressInterval = setInterval(() => {
            setCurrentStepIndex(prev => {
                if (prev < steps.length - 1) {
                    // Update current step to completed and next to thinking/executing
                    setSteps(currentSteps =>
                        currentSteps.map((step, index) => {
                            if (index === prev) {
                                return { ...step, status: 'completed', actualTime: formatTime(elapsedTime) };
                            } else if (index === prev + 1) {
                                return { ...step, status: step.type === 'execution' ? 'executing' : 'thinking' };
                            }
                            return step;
                        })
                    );
                    return prev + 1;
                } else {
                    // Complete the last step
                    setSteps(currentSteps =>
                        currentSteps.map((step, index) =>
                            index === steps.length - 1
                                ? { ...step, status: 'completed', actualTime: formatTime(elapsedTime) }
                                : step
                        )
                    );
                    setIsRunning(false);
                    onComplete?.('Task completed successfully! All steps have been executed and the requested functionality has been implemented.');
                    return prev;
                }
            });
        }, 4000); // Change step every 4 seconds

        return () => clearInterval(progressInterval);
    }, [autoStart, isRunning, steps.length, onComplete, elapsedTime]);

    // Simulate command execution and output
    useEffect(() => {
        const currentStep = steps[currentStepIndex];
        if (currentStep?.type === 'execution' && currentStep.status === 'executing') {
            const commands = currentStep.commands || ['Processing...'];
            let commandIndex = 0;

            const commandInterval = setInterval(() => {
                if (commandIndex < commands.length) {
                    setCurrentOutput(prev => prev + `$ ${commands[commandIndex]}\n`);
                    commandIndex++;
                } else {
                    clearInterval(commandInterval);
                    setCurrentOutput(prev => prev + '\n✅ All commands executed successfully!\n');
                }
            }, 2000);

            return () => clearInterval(commandInterval);
        }
    }, [steps, currentStepIndex]);

    const formatTime = (milliseconds: number): string => {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const toggleCard = (stepId: string) => {
        const newExpanded = new Set(expandedCards);
        if (newExpanded.has(stepId)) {
            newExpanded.delete(stepId);
        } else {
            newExpanded.add(stepId);
        }
        setExpandedCards(newExpanded);
    };

    const getStatusIcon = (step: AgenticStep) => {
        switch (step.status) {
            case 'thinking':
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 20 }} />;
            case 'executing':
                return <PlayArrow sx={{ color: '#FF9800', fontSize: 20 }} />;
            case 'completed':
                return <CheckCircle sx={{ color: '#4CAF50', fontSize: 20 }} />;
            case 'error':
                return <Schedule sx={{ color: '#F44336', fontSize: 20 }} />;
            default:
                return <Schedule sx={{ color: '#9DA1A4', fontSize: 20 }} />;
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'thinking':
                return <AutoAwesome sx={{ color: '#2B776E', fontSize: 16 }} />;
            case 'planning':
                return <TaskAlt sx={{ color: '#2196F3', fontSize: 16 }} />;
            case 'execution':
                return <Terminal sx={{ color: '#FF9800', fontSize: 16 }} />;
            case 'summary':
                return <Assignment sx={{ color: '#4CAF50', fontSize: 16 }} />;
            default:
                return <Schedule sx={{ color: '#9DA1A4', fontSize: 16 }} />;
        }
    };

    const getStatusText = (step: AgenticStep) => {
        if (step.status === 'completed') {
            return `Completed in: ${step.actualTime || step.estimatedTime}`;
        } else if (step.status === 'thinking' || step.status === 'executing') {
            return `${formatTime(elapsedTime)} Estimated time: ${step.estimatedTime}`;
        }
        return `Estimated time: ${step.estimatedTime}`;
    };

    const getCardBackgroundColor = (step: AgenticStep) => {
        switch (step.status) {
            case 'thinking':
                return 'rgba(251, 251, 251, 1)';
            case 'executing':
                return 'rgba(255, 248, 225, 1)';
            case 'completed':
                return 'rgba(245, 255, 245, 1)';
            case 'error':
                return 'rgba(255, 245, 245, 1)';
            default:
                return 'rgba(251, 251, 251, 1)';
        }
    };

    return (
        <Box sx={{
            width: '100%',
            maxWidth: '600px',
            backgroundColor: '#F5F5F5',
            borderRadius: '12px',
            p: 2
        }}>
            {/* Header */}
            <Box sx={{ mb: 2 }}>
                <Typography variant="caption" sx={{
                    color: '#9DA1A4',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    fontFamily: 'Space Grotesk, sans-serif',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                }}>
                    Agentic AI Processing
                </Typography>
            </Box>

            {/* Progress Bar */}
            {showProgress && (
                <Box sx={{ mb: 2 }}>
                    <LinearProgress
                        variant="determinate"
                        value={(currentStepIndex / (steps.length - 1)) * 100}
                        sx={{
                            height: 4,
                            borderRadius: 2,
                            backgroundColor: '#E0E0E0',
                            '& .MuiLinearProgress-bar': {
                                backgroundColor: '#2B776E',
                                borderRadius: 2
                            }
                        }}
                    />
                </Box>
            )}

            {/* Steps */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {steps.map((step, index) => {
                    const isExpanded = expandedCards.has(step.id);
                    const isCurrentStep = index === currentStepIndex;

                    return (
                        <Fade key={step.id} in={true} timeout={300 + index * 100}>
                            <Card sx={{
                                border: '1px solid #E0E0E0',
                                borderRadius: '8px',
                                backgroundColor: getCardBackgroundColor(step),
                                boxShadow: 'none',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    boxShadow: '0px 2px 8px rgba(0,0,0,0.1)'
                                }
                            }}>
                                <CardContent sx={{ p: 2 }}>
                                    {/* Card Header */}
                                    <Box sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        mb: 1
                                    }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {getStatusIcon(step)}
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                {getTypeIcon(step.type)}
                                                <Typography variant="subtitle2" sx={{
                                                    fontWeight: 700,
                                                    color: '#333',
                                                    fontFamily: 'Space Grotesk, sans-serif',
                                                    fontSize: '1rem'
                                                }}>
                                                    {step.title}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <IconButton
                                            size="small"
                                            onClick={() => toggleCard(step.id)}
                                            sx={{ p: 0.5 }}
                                        >
                                            {isExpanded ? <ExpandLess /> : <ExpandMore />}
                                        </IconButton>
                                    </Box>

                                    {/* Time Display */}
                                    <Typography variant="body2" sx={{
                                        fontFamily: 'Inter, sans-serif',
                                        fontSize: '0.875rem',
                                        fontWeight: 700,
                                        color: '#9DA1A4',
                                        mb: 1
                                    }}>
                                        {getStatusText(step)}
                                    </Typography>

                                    {/* Thinking Animation */}
                                    {(step.status === 'thinking' || step.status === 'executing') && (
                                        <Box sx={{ mb: 1 }}>
                                            <Box sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 0.5
                                            }}>
                                                {[0, 1, 2].map((i) => (
                                                    <Box
                                                        key={i}
                                                        sx={{
                                                            width: 4,
                                                            height: 4,
                                                            borderRadius: '50%',
                                                            backgroundColor: step.status === 'executing' ? '#FF9800' : '#2B776E',
                                                            animation: 'pulse 1.5s ease-in-out infinite',
                                                            animationDelay: `${i * 0.2}s`,
                                                            '@keyframes pulse': {
                                                                '0%, 100%': {
                                                                    opacity: 0.3,
                                                                    transform: 'scale(1)'
                                                                },
                                                                '50%': {
                                                                    opacity: 1,
                                                                    transform: 'scale(1.2)'
                                                                }
                                                            }
                                                        }}
                                                    />
                                                ))}
                                            </Box>
                                        </Box>
                                    )}

                                    {/* Expandable Content */}
                                    <Collapse in={isExpanded}>
                                        <Box sx={{
                                            position: 'relative',
                                            mt: 2,
                                            pt: 2,
                                            borderTop: '1px solid #E0E0E0'
                                        }}>
                                            {/* Accent line */}
                                            <Box sx={{
                                                position: 'absolute',
                                                left: 0,
                                                top: 0,
                                                bottom: 0,
                                                width: '3px',
                                                backgroundColor: step.status === 'executing' ? '#FF9800' : '#2B776E',
                                                borderRadius: '2px'
                                            }} />
                                            <Typography variant="body2" sx={{
                                                fontFamily: 'Inter, sans-serif',
                                                fontSize: '0.875rem',
                                                fontWeight: 400,
                                                color: '#797979',
                                                lineHeight: 1.6,
                                                pl: 2,
                                                mb: 2
                                            }}>
                                                {step.content}
                                            </Typography>

                                            {/* Commands List */}
                                            {step.commands && step.status === 'executing' && (
                                                <Box sx={{ pl: 2 }}>
                                                    <Typography variant="body2" sx={{
                                                        fontFamily: 'Inter, sans-serif',
                                                        fontSize: '0.8rem',
                                                        fontWeight: 500,
                                                        color: '#333',
                                                        mb: 1
                                                    }}>
                                                        Executing Commands:
                                                    </Typography>
                                                    <List dense>
                                                        {step.commands.map((command, cmdIndex) => (
                                                            <ListItem key={cmdIndex} sx={{ px: 0, py: 0.5 }}>
                                                                <ListItemIcon sx={{ minWidth: 24 }}>
                                                                    <Terminal sx={{ color: '#FF9800', fontSize: 14 }} />
                                                                </ListItemIcon>
                                                                <ListItemText
                                                                    primary={
                                                                        <Typography variant="body2" sx={{
                                                                            fontFamily: 'monospace',
                                                                            fontSize: '0.75rem',
                                                                            color: '#666',
                                                                            lineHeight: 1.4
                                                                        }}>
                                                                            {command}
                                                                        </Typography>
                                                                    }
                                                                />
                                                            </ListItem>
                                                        ))}
                                                    </List>
                                                </Box>
                                            )}

                                            {/* Live Output */}
                                            {step.type === 'execution' && step.status === 'executing' && currentOutput && (
                                                <Box sx={{ pl: 2, mt: 2 }}>
                                                    <Typography variant="body2" sx={{
                                                        fontFamily: 'Inter, sans-serif',
                                                        fontSize: '0.8rem',
                                                        fontWeight: 500,
                                                        color: '#333',
                                                        mb: 1
                                                    }}>
                                                        Live Output:
                                                    </Typography>
                                                    <Paper sx={{
                                                        p: 1,
                                                        backgroundColor: '#1E1E1E',
                                                        color: '#00FF00',
                                                        fontFamily: 'monospace',
                                                        fontSize: '0.75rem',
                                                        maxHeight: '200px',
                                                        overflow: 'auto',
                                                        whiteSpace: 'pre-wrap'
                                                    }}>
                                                        {currentOutput}
                                                    </Paper>
                                                </Box>
                                            )}
                                        </Box>
                                    </Collapse>
                                </CardContent>
                            </Card>
                        </Fade>
                    );
                })}
            </Box>

            {/* Status Chip */}
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                <Chip
                    label={isRunning ? 'Processing...' : 'Completed'}
                    size="small"
                    sx={{
                        fontSize: '0.75rem',
                        height: '24px',
                        backgroundColor: isRunning ? '#2B776E' : '#4CAF50',
                        color: 'white',
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontWeight: 500,
                        animation: isRunning ? 'pulse 2s ease-in-out infinite' : 'none',
                        '@keyframes pulse': {
                            '0%, 100%': {
                                opacity: 1
                            },
                            '50%': {
                                opacity: 0.7
                            }
                        }
                    }}
                />
            </Box>
        </Box>
    );
};

export default AgenticThinkingProcess;
