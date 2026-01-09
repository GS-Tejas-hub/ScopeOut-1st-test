import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    TextField,
    Card,
    CardContent,
    Chip,
    LinearProgress,
    Fade,
    Zoom
} from "@mui/material";
import {
    CheckCircle,
    SkipNext,
    Send,
    AutoAwesome,
    Casino
} from '@mui/icons-material';

export interface QuestionSuggestion {
    label: string;
    value: string;
}

export interface Question {
    id: string;
    question: string;
    category: string;
    suggestions: QuestionSuggestion[];
}

export interface QuestionPhaseProps {
    questions: Question[];
    currentQuestionIndex: number;
    collectedAnswers: Record<string, string>;
    isLoading?: boolean;
    onAnswer: (questionId: string, answer: string) => void;
    onSkip: (questionId: string) => void;
    onComplete?: () => void;
}

const QuestionPhase: React.FC<QuestionPhaseProps> = ({
    questions,
    currentQuestionIndex,
    collectedAnswers,
    isLoading = false,
    onAnswer,
    onSkip,
    onComplete
}) => {
    const [customInput, setCustomInput] = useState('');
    const [animateIn, setAnimateIn] = useState(false);

    const currentQuestion = questions[currentQuestionIndex];
    const progress = questions.length > 0
        ? ((currentQuestionIndex) / questions.length) * 100
        : 0;
    const isComplete = currentQuestionIndex >= questions.length;

    useEffect(() => {
        // Trigger animation when question changes
        setAnimateIn(false);
        const timer = setTimeout(() => setAnimateIn(true), 100);
        return () => clearTimeout(timer);
    }, [currentQuestionIndex]);

    useEffect(() => {
        if (isComplete && onComplete) {
            onComplete();
        }
    }, [isComplete, onComplete]);

    const handleSuggestionClick = (suggestion: QuestionSuggestion) => {
        if (!currentQuestion) return;

        if (suggestion.value === '__random__' || suggestion.value === '__ai_suggest__') {
            // Trigger AI to generate a random value
            onAnswer(currentQuestion.id, `__generate_${currentQuestion.category}__`);
        } else {
            onAnswer(currentQuestion.id, suggestion.value);
        }
        setCustomInput('');
    };

    const handleCustomSubmit = () => {
        if (!currentQuestion || !customInput.trim()) return;
        onAnswer(currentQuestion.id, customInput.trim());
        setCustomInput('');
    };

    const handleSkip = () => {
        if (!currentQuestion) return;
        onSkip(currentQuestion.id);
    };

    if (isComplete) {
        return (
            <Card sx={{
                border: '2px solid #27ae60',
                borderRadius: '12px',
                backgroundColor: '#f0fff4'
            }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <CheckCircle sx={{ color: '#27ae60', fontSize: 32 }} />
                        <Typography sx={{
                            fontWeight: 700,
                            fontSize: '1.1rem',
                            color: '#27ae60'
                        }}>
                            All questions answered! 🎉
                        </Typography>
                    </Box>
                    <Typography sx={{ fontSize: '0.9rem', color: '#666', mb: 2 }}>
                        I have all the information I need. Now analyzing and building your app...
                    </Typography>
                    <LinearProgress
                        sx={{
                            borderRadius: '4px',
                            '& .MuiLinearProgress-bar': {
                                backgroundColor: '#27ae60'
                            }
                        }}
                    />
                </CardContent>
            </Card>
        );
    }

    if (!currentQuestion) {
        return null;
    }

    return (
        <Box sx={{ width: '100%', maxWidth: '500px' }}>
            {/* Progress Bar */}
            <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography sx={{ fontSize: '0.75rem', color: '#888' }}>
                        Question {currentQuestionIndex + 1} of {questions.length}
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', color: '#888' }}>
                        {Math.round(progress)}% complete
                    </Typography>
                </Box>
                <LinearProgress
                    variant="determinate"
                    value={progress}
                    sx={{
                        height: 6,
                        borderRadius: '3px',
                        backgroundColor: '#e0e0e0',
                        '& .MuiLinearProgress-bar': {
                            backgroundColor: '#9B59B6',
                            borderRadius: '3px'
                        }
                    }}
                />
            </Box>

            {/* Previously Answered Summary */}
            {Object.keys(collectedAnswers).length > 0 && (
                <Box sx={{ mb: 2 }}>
                    <Typography sx={{ fontSize: '0.75rem', color: '#888', mb: 1 }}>
                        ✅ Already answered:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {Object.entries(collectedAnswers).slice(-3).map(([key, value]) => (
                            <Chip
                                key={key}
                                label={value.length > 20 ? value.substring(0, 20) + '...' : value}
                                size="small"
                                sx={{
                                    backgroundColor: '#e8f5e9',
                                    color: '#2e7d32',
                                    fontSize: '0.7rem'
                                }}
                            />
                        ))}
                    </Box>
                </Box>
            )}

            {/* Question Card */}
            <Fade in={animateIn} timeout={300}>
                <Card sx={{
                    border: '2px solid #9B59B6',
                    borderRadius: '12px',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 4px 20px rgba(155, 89, 182, 0.2)',
                }}>
                    <CardContent sx={{ p: 2.5 }}>
                        {/* Question Header */}
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
                            <Box sx={{
                                backgroundColor: '#9B59B6',
                                borderRadius: '50%',
                                width: 36,
                                height: 36,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <AutoAwesome sx={{ color: 'white', fontSize: 20 }} />
                            </Box>
                            <Typography sx={{
                                fontSize: '1rem',
                                fontWeight: 600,
                                color: '#333',
                                lineHeight: 1.4
                            }}>
                                {currentQuestion.question}
                            </Typography>
                        </Box>

                        {/* Suggestion Buttons */}
                        <Box sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 1,
                            mb: 2
                        }}>
                            {currentQuestion.suggestions.map((suggestion, index) => (
                                <Zoom in={animateIn} style={{ transitionDelay: `${index * 50}ms` }} key={suggestion.value}>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => handleSuggestionClick(suggestion)}
                                        disabled={isLoading}
                                        startIcon={
                                            suggestion.value === '__random__' || suggestion.value === '__ai_suggest__'
                                                ? <Casino sx={{ fontSize: 16 }} />
                                                : undefined
                                        }
                                        sx={{
                                            textTransform: 'none',
                                            borderRadius: '20px',
                                            borderColor: suggestion.value === '__random__' || suggestion.value === '__ai_suggest__'
                                                ? '#f39c12'
                                                : '#9B59B6',
                                            color: suggestion.value === '__random__' || suggestion.value === '__ai_suggest__'
                                                ? '#f39c12'
                                                : '#9B59B6',
                                            fontSize: '0.85rem',
                                            px: 2,
                                            '&:hover': {
                                                backgroundColor: suggestion.value === '__random__' || suggestion.value === '__ai_suggest__'
                                                    ? 'rgba(243, 156, 18, 0.1)'
                                                    : 'rgba(155, 89, 182, 0.1)',
                                                borderColor: suggestion.value === '__random__' || suggestion.value === '__ai_suggest__'
                                                    ? '#f39c12'
                                                    : '#9B59B6'
                                            }
                                        }}
                                    >
                                        {suggestion.label}
                                    </Button>
                                </Zoom>
                            ))}
                        </Box>

                        {/* Divider */}
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            mb: 2
                        }}>
                            <Box sx={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }} />
                            <Typography sx={{ fontSize: '0.75rem', color: '#999' }}>
                                or type your own
                            </Typography>
                            <Box sx={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }} />
                        </Box>

                        {/* Custom Input */}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Type your answer..."
                                value={customInput}
                                onChange={(e) => setCustomInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleCustomSubmit()}
                                disabled={isLoading}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '8px',
                                        '&.Mui-focused fieldset': {
                                            borderColor: '#9B59B6'
                                        }
                                    }
                                }}
                            />
                            <Button
                                variant="contained"
                                onClick={handleCustomSubmit}
                                disabled={!customInput.trim() || isLoading}
                                sx={{
                                    backgroundColor: '#9B59B6',
                                    minWidth: '44px',
                                    '&:hover': {
                                        backgroundColor: '#8e44ad'
                                    }
                                }}
                            >
                                <Send sx={{ fontSize: 18 }} />
                            </Button>
                        </Box>

                        {/* Skip Button */}
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            mt: 2
                        }}>
                            <Button
                                size="small"
                                startIcon={<SkipNext />}
                                onClick={handleSkip}
                                disabled={isLoading}
                                sx={{
                                    textTransform: 'none',
                                    color: '#999',
                                    fontSize: '0.8rem',
                                    '&:hover': {
                                        color: '#666',
                                        backgroundColor: 'rgba(0,0,0,0.04)'
                                    }
                                }}
                            >
                                Skip (AI will assume)
                            </Button>
                        </Box>
                    </CardContent>
                </Card>
            </Fade>

            {/* Loading Indicator */}
            {isLoading && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <LinearProgress sx={{ borderRadius: '4px' }} />
                    <Typography sx={{ fontSize: '0.8rem', color: '#888', mt: 1 }}>
                        Processing your answer...
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default QuestionPhase;
