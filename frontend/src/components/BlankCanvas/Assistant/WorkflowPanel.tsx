import React, { useEffect } from 'react';
import { Box, Typography, Button, CircularProgress, Alert } from '@mui/material';
import { Refresh, CheckCircle } from '@mui/icons-material';
import EditablePlan from './EditablePlan';
import QuestionPhase from './QuestionPhase';
import PageBuildingProgress from './PageBuildingProgress';
import useIntelligentWorkflow, { EditablePlanStep } from './hooks/useIntelligentWorkflow';
import { AIProvider } from '../../../api/ai';

interface WorkflowPanelProps {
    prompt: string;
    provider: AIProvider;
    onComplete?: (generatedPages: any[]) => void;
    onReset?: () => void;
    // Chat persistence params for MongoDB
    chatId?: string | null;
    projectId?: string | null;
}

const WorkflowPanel: React.FC<WorkflowPanelProps> = ({
    prompt,
    provider,
    onComplete,
    onReset,
    chatId,
    projectId
}) => {
    const {
        state,
        isProcessing,
        startWorkflow,
        updatePlan,
        runPlan,
        answerQuestion,
        skipQuestion,
        resetWorkflow
    } = useIntelligentWorkflow(provider, chatId, projectId);

    // Start workflow when prompt is provided
    useEffect(() => {
        if (prompt && state.phase === 'idle') {
            startWorkflow(prompt);
        }
    }, [prompt, state.phase, startWorkflow]);

    // Notify parent when complete
    useEffect(() => {
        if (state.phase === 'complete' && onComplete) {
            onComplete(state.generatedPages);
        }
    }, [state.phase, state.generatedPages, onComplete]);

    const handleReset = () => {
        resetWorkflow();
        if (onReset) {
            onReset();
        }
    };

    // Render based on phase
    const renderContent = () => {
        switch (state.phase) {
            case 'idle':
                return null;

            case 'analyzing_prompt':
                return (
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 2,
                        p: 3
                    }}>
                        <CircularProgress size={40} sx={{ color: '#9B59B6' }} />
                        <Typography sx={{ color: '#666', fontSize: '0.9rem' }}>
                            Analyzing your request...
                        </Typography>
                    </Box>
                );

            case 'planning':
                return (
                    <Box sx={{ p: 2 }}>
                        <EditablePlan
                            plan={{
                                summary: state.plan.summary,
                                steps: state.plan.steps
                            }}
                            planState="completed"
                            onRun={runPlan}
                            onRegenerate={() => startWorkflow(state.originalPrompt)}
                            onPlanUpdate={(updatedPlan) => updatePlan({
                                summary: updatedPlan.summary || state.plan.summary,
                                steps: updatedPlan.steps as EditablePlanStep[]
                            })}
                            showActions={true}
                        />
                    </Box>
                );

            case 'questions':
                return (
                    <Box sx={{ p: 2 }}>
                        {/* Show current step indicator */}
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            mb: 2,
                            p: 1.5,
                            backgroundColor: 'rgba(155, 89, 182, 0.1)',
                            borderRadius: '8px'
                        }}>
                            <Box sx={{
                                backgroundColor: '#F5A623',
                                color: '#333',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                1
                            </Box>
                            <Typography sx={{ fontWeight: 600, color: '#333', fontSize: '0.9rem' }}>
                                📝 Gathering Requirements
                            </Typography>
                        </Box>

                        <QuestionPhase
                            questions={state.questions}
                            currentQuestionIndex={state.currentQuestionIndex}
                            collectedAnswers={state.collectedAnswers}
                            isLoading={isProcessing}
                            onAnswer={answerQuestion}
                            onSkip={skipQuestion}
                        />
                    </Box>
                );

            case 'analyzing_pages':
                return (
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 2,
                        p: 3
                    }}>
                        <CircularProgress size={40} sx={{ color: '#9B59B6' }} />
                        <Typography sx={{ color: '#666', fontSize: '0.9rem', textAlign: 'center' }}>
                            Analyzing requirements and determining pages...
                        </Typography>
                        <Typography sx={{ color: '#888', fontSize: '0.8rem' }}>
                            ✅ {Object.keys(state.collectedAnswers).length} requirements collected
                        </Typography>
                    </Box>
                );

            case 'building':
                return (
                    <Box sx={{ p: 2 }}>
                        {/* Show current step indicator */}
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            mb: 2,
                            p: 1.5,
                            backgroundColor: 'rgba(155, 89, 182, 0.1)',
                            borderRadius: '8px'
                        }}>
                            <Box sx={{
                                backgroundColor: '#F5A623',
                                color: '#333',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                3
                            </Box>
                            <Typography sx={{ fontWeight: 600, color: '#333', fontSize: '0.9rem' }}>
                                🏗️ Generating Code
                            </Typography>
                        </Box>

                        <PageBuildingProgress
                            appName={state.pageAnalysis?.appName || 'Your App'}
                            pages={state.pages}
                            currentPageIndex={state.currentPageIndex}
                            overallProgress={state.overallProgress}
                            estimatedTimeRemaining={
                                state.currentPageIndex < state.pages.length
                                    ? `~${(state.pages.length - state.currentPageIndex) * 30}s`
                                    : undefined
                            }
                        />
                    </Box>
                );

            case 'complete':
                return (
                    <Box sx={{ p: 2 }}>
                        {/* Success Header */}
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            mb: 3,
                            p: 2,
                            background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
                            borderRadius: '16px',
                            border: '1px solid #a5d6a7'
                        }}>
                            <CheckCircle sx={{ color: '#27ae60', fontSize: 40 }} />
                            <Box>
                                <Typography sx={{ fontWeight: 700, color: '#1b5e20', fontSize: '1.1rem' }}>
                                    🎉 Design Successfully Completed!
                                </Typography>
                                <Typography sx={{ color: '#388e3c', fontSize: '0.85rem' }}>
                                    {state.generatedPages.length} pages generated • Production-ready code
                                </Typography>
                            </Box>
                        </Box>

                        {/* Generated Files List */}
                        <Box sx={{ mb: 3 }}>
                            <Typography sx={{ fontWeight: 600, color: '#333', fontSize: '0.95rem', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                                📁 Generated Files
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                                {state.generatedPages.map((page, idx) => (
                                    <Box
                                        key={idx}
                                        sx={{
                                            p: 1.5,
                                            backgroundColor: '#f8f9fa',
                                            borderRadius: '8px',
                                            border: '1px solid #e9ecef',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1
                                        }}
                                    >
                                        <CheckCircle sx={{ color: '#27ae60', fontSize: 18 }} />
                                        <Typography sx={{ fontFamily: 'monospace', fontSize: '0.85rem', fontWeight: 500 }}>
                                            {page.fileName}
                                        </Typography>
                                        <Typography sx={{ color: '#666', fontSize: '0.8rem', ml: 'auto' }}>
                                            {page.pageName}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Box>

                        {/* Key Features Section */}
                        <Box sx={{ mb: 3 }}>
                            <Typography sx={{ fontWeight: 600, color: '#333', fontSize: '0.95rem', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                                ✨ Key Features Delivered
                            </Typography>
                            <Box sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(2, 1fr)',
                                gap: 1
                            }}>
                                {[
                                    { icon: '🎨', text: 'React + Tailwind CSS' },
                                    { icon: '📱', text: 'Responsive Design' },
                                    { icon: '🧩', text: 'Reusable Components' },
                                    { icon: '🔧', text: 'TypeScript Support' },
                                    { icon: '🎭', text: 'Lucide Icons' },
                                    { icon: '⚡', text: 'Production Ready' }
                                ].map((feature, idx) => (
                                    <Box
                                        key={idx}
                                        sx={{
                                            p: 1,
                                            backgroundColor: '#f5f0ff',
                                            borderRadius: '8px',
                                            fontSize: '0.8rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 0.75
                                        }}
                                    >
                                        <span>{feature.icon}</span>
                                        <span style={{ color: '#5a4a7a' }}>{feature.text}</span>
                                    </Box>
                                ))}
                            </Box>
                        </Box>

                        {/* Code Preview Placeholder */}
                        <Box sx={{ mb: 3 }}>
                            <Typography sx={{ fontWeight: 600, color: '#333', fontSize: '0.95rem', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                                👁️ Preview
                            </Typography>
                            <Box sx={{
                                p: 3,
                                backgroundColor: '#1e1e2e',
                                borderRadius: '12px',
                                border: '1px solid #2d2d3d',
                                textAlign: 'center',
                                minHeight: '150px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1.5
                            }}>
                                <Box sx={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: '50%',
                                    backgroundColor: 'rgba(155, 89, 182, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Typography sx={{ fontSize: '2rem' }}>🖥️</Typography>
                                </Box>
                                <Typography sx={{ color: '#a0a0a0', fontSize: '0.9rem' }}>
                                    Live Preview Coming Soon
                                </Typography>
                                <Typography sx={{ color: '#666', fontSize: '0.75rem' }}>
                                    Code files saved to: backend/generated-apps/
                                </Typography>
                            </Box>
                        </Box>

                        {/* Start Over Button */}
                        <Box sx={{ textAlign: 'center' }}>
                            <Button
                                variant="outlined"
                                startIcon={<Refresh />}
                                onClick={handleReset}
                                sx={{
                                    textTransform: 'none',
                                    borderColor: '#9B59B6',
                                    color: '#9B59B6',
                                    px: 4,
                                    py: 1,
                                    borderRadius: '24px',
                                    '&:hover': {
                                        borderColor: '#8e44ad',
                                        backgroundColor: 'rgba(155, 89, 182, 0.05)'
                                    }
                                }}
                            >
                                Start New Design
                            </Button>
                        </Box>
                    </Box>
                );

            case 'error':
                return (
                    <Box sx={{ p: 2 }}>
                        <Alert
                            severity="error"
                            sx={{ mb: 2 }}
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={() => startWorkflow(state.originalPrompt)}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            {state.error || 'Something went wrong'}
                        </Alert>
                        <Button
                            variant="outlined"
                            onClick={handleReset}
                            sx={{ textTransform: 'none' }}
                        >
                            Start Over
                        </Button>
                    </Box>
                );

            default:
                return null;
        }
    };

    return (
        <Box sx={{
            width: '100%',
            minHeight: '200px'
        }}>
            {renderContent()}
        </Box>
    );
};

export default WorkflowPanel;
