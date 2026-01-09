import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Button,
    TextField,
    Tooltip
} from "@mui/material";
import {
    CheckCircle,
    AutoAwesome,
    Refresh,
    Edit,
    Delete,
    Add,
    Save
} from '@mui/icons-material';

export interface EditablePlanStep {
    id: string;
    step: number;
    title: string;
    description: string;
    isEditing?: boolean;
}

export interface EditablePlanData {
    summary?: string;
    steps: EditablePlanStep[];
}

export interface EditablePlanProps {
    plan: EditablePlanData;
    planState: 'planning' | 'completed' | 'idle';
    onRun?: () => void;
    onRegenerate?: () => void;
    onPlanUpdate?: (updatedPlan: EditablePlanData) => void;
    showActions?: boolean;
}

const EditablePlan: React.FC<EditablePlanProps> = ({
    plan,
    planState,
    onRun,
    onRegenerate,
    onPlanUpdate,
    showActions = true
}) => {
    const [editingStepId, setEditingStepId] = useState<string | null>(null);
    const [editedTitle, setEditedTitle] = useState('');
    const [editedDescription, setEditedDescription] = useState('');
    const [isAddingStep, setIsAddingStep] = useState(false);
    const [newStepTitle, setNewStepTitle] = useState('');
    const [newStepDescription, setNewStepDescription] = useState('');
    const [elapsedTime, setElapsedTime] = useState(0);
    const [startTime] = useState(Date.now());

    // Timer for planning state
    useEffect(() => {
        if (planState === 'planning') {
            const timer = setInterval(() => {
                setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [planState, startTime]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleEditStep = (step: EditablePlanStep) => {
        setEditingStepId(step.id);
        setEditedTitle(step.title);
        setEditedDescription(step.description);
    };

    const handleSaveEdit = () => {
        if (!editingStepId || !onPlanUpdate) return;

        const updatedSteps = plan.steps.map(step =>
            step.id === editingStepId
                ? { ...step, title: editedTitle, description: editedDescription }
                : step
        );

        onPlanUpdate({ ...plan, steps: updatedSteps });
        setEditingStepId(null);
        setEditedTitle('');
        setEditedDescription('');
    };

    const handleCancelEdit = () => {
        setEditingStepId(null);
        setEditedTitle('');
        setEditedDescription('');
    };

    const handleDeleteStep = (stepId: string) => {
        if (!onPlanUpdate) return;

        const updatedSteps = plan.steps
            .filter(step => step.id !== stepId)
            .map((step, index) => ({ ...step, step: index + 1 }));

        onPlanUpdate({ ...plan, steps: updatedSteps });
    };

    const handleAddStep = () => {
        if (!onPlanUpdate || !newStepTitle.trim()) return;

        const newStep: EditablePlanStep = {
            id: `step_${Date.now()}`,
            step: plan.steps.length + 1,
            title: newStepTitle,
            description: newStepDescription || newStepTitle
        };

        onPlanUpdate({ ...plan, steps: [...plan.steps, newStep] });
        setIsAddingStep(false);
        setNewStepTitle('');
        setNewStepDescription('');
    };

    return (
        <Box sx={{ width: '100%', maxWidth: '400px' }}>
            {/* Planning Status Header - Purple background */}
            {planState === 'planning' && (
                <Box sx={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)',
                    borderRadius: '16px',
                    p: 2,
                    mb: 2,
                    color: 'white'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <AutoAwesome sx={{ fontSize: 18 }} />
                        <Typography sx={{
                            fontWeight: 600,
                            fontSize: '0.95rem',
                            fontFamily: 'Inter, sans-serif'
                        }}>
                            Making plan...
                        </Typography>
                    </Box>
                    <Typography sx={{
                        fontSize: '0.8rem',
                        opacity: 0.9,
                        fontFamily: 'Inter, sans-serif'
                    }}>
                        {formatTime(elapsedTime)} Estimated time: 2 minutes
                    </Typography>
                </Box>
            )}

            {/* Plan Card */}
            {(planState === 'completed' || plan.steps.length > 0) && (
                <Box sx={{
                    border: '3px solid #9B59B6',
                    borderRadius: '16px',
                    backgroundColor: '#FFFFFF',
                    overflow: 'hidden',
                    boxShadow: '0 4px 20px rgba(155, 89, 182, 0.2)',
                }}>
                    {/* Header Section */}
                    <Box sx={{ p: 2.5, pb: 2 }}>
                        {/* Plan Header with Checkmark */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <CheckCircle sx={{ color: '#2B776E', fontSize: 22 }} />
                            <Typography sx={{
                                fontWeight: 600,
                                color: '#333',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '1rem'
                            }}>
                                Plan
                            </Typography>
                        </Box>

                        {/* Completed in time */}
                        <Typography sx={{
                            fontSize: '0.85rem',
                            color: '#666',
                            fontFamily: 'Inter, sans-serif',
                            mb: 2
                        }}>
                            Completed in: {planState === 'completed' ? '2 minutes' : 'Processing...'}
                        </Typography>

                        {/* Divider */}
                        <Box sx={{
                            height: '1px',
                            backgroundColor: '#E5E5E5',
                            mx: -2.5,
                            mb: 2
                        }} />

                        {/* Summary with left border */}
                        {plan.summary && (
                            <Box sx={{
                                position: 'relative',
                                pl: 2,
                                mb: 2.5
                            }}>
                                <Box sx={{
                                    position: 'absolute',
                                    left: 0,
                                    top: 0,
                                    bottom: 0,
                                    width: '4px',
                                    backgroundColor: '#9B59B6',
                                    borderRadius: '2px'
                                }} />
                                <Typography sx={{
                                    fontSize: '0.9rem',
                                    color: '#333',
                                    fontFamily: 'Inter, sans-serif',
                                    lineHeight: 1.5
                                }}>
                                    {plan.summary}
                                </Typography>
                            </Box>
                        )}

                        {/* Steps List */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {plan.steps.map((step) => (
                                <Box
                                    key={step.id}
                                    sx={{
                                        display: 'flex',
                                        gap: 1.5,
                                        alignItems: 'flex-start',
                                        position: 'relative',
                                        '&:hover .edit-actions': {
                                            opacity: 1
                                        }
                                    }}
                                >
                                    {/* Step Badge - Yellow pill */}
                                    <Box sx={{
                                        backgroundColor: '#F5A623',
                                        color: '#333',
                                        fontWeight: 600,
                                        fontSize: '0.7rem',
                                        px: 1.5,
                                        py: 0.5,
                                        borderRadius: '20px',
                                        fontFamily: 'Inter, sans-serif',
                                        flexShrink: 0,
                                        minWidth: '50px',
                                        textAlign: 'center',
                                        mt: 0.25
                                    }}>
                                        Step {step.step}
                                    </Box>

                                    {/* Step Content */}
                                    <Box sx={{ flex: 1 }}>
                                        {editingStepId === step.id ? (
                                            // Edit Mode
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                <TextField
                                                    size="small"
                                                    placeholder="Step title"
                                                    value={editedTitle}
                                                    onChange={(e) => setEditedTitle(e.target.value)}
                                                    fullWidth
                                                    sx={{
                                                        '& .MuiInputBase-input': {
                                                            fontSize: '0.85rem',
                                                            fontWeight: 600
                                                        }
                                                    }}
                                                />
                                                <TextField
                                                    size="small"
                                                    placeholder="Description"
                                                    value={editedDescription}
                                                    onChange={(e) => setEditedDescription(e.target.value)}
                                                    multiline
                                                    rows={2}
                                                    fullWidth
                                                    sx={{
                                                        '& .MuiInputBase-input': {
                                                            fontSize: '0.8rem'
                                                        }
                                                    }}
                                                />
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        startIcon={<Save sx={{ fontSize: 14 }} />}
                                                        onClick={handleSaveEdit}
                                                        sx={{
                                                            backgroundColor: '#2B776E',
                                                            textTransform: 'none',
                                                            fontSize: '0.75rem',
                                                            py: 0.5
                                                        }}
                                                    >
                                                        Save
                                                    </Button>
                                                    <Button
                                                        size="small"
                                                        onClick={handleCancelEdit}
                                                        sx={{
                                                            textTransform: 'none',
                                                            fontSize: '0.75rem'
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </Box>
                                            </Box>
                                        ) : (
                                            // View Mode
                                            <Typography sx={{
                                                fontSize: '0.85rem',
                                                color: '#333',
                                                fontFamily: 'Inter, sans-serif',
                                                lineHeight: 1.5
                                            }}>
                                                {step.description || step.title}
                                            </Typography>
                                        )}
                                    </Box>

                                    {/* Edit Actions - Only show on hover */}
                                    {editingStepId !== step.id && (
                                        <Box
                                            className="edit-actions"
                                            sx={{
                                                display: 'flex',
                                                gap: 0.25,
                                                opacity: 0,
                                                transition: 'opacity 0.2s ease'
                                            }}
                                        >
                                            <Tooltip title="Edit">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleEditStep(step)}
                                                    sx={{ p: 0.5, '&:hover': { color: '#9B59B6' } }}
                                                >
                                                    <Edit sx={{ fontSize: 14 }} />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleDeleteStep(step.id)}
                                                    sx={{ p: 0.5, '&:hover': { color: '#e74c3c' } }}
                                                >
                                                    <Delete sx={{ fontSize: 14 }} />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    )}
                                </Box>
                            ))}

                            {/* Add New Step */}
                            {isAddingStep ? (
                                <Box sx={{
                                    p: 1.5,
                                    backgroundColor: '#f8f5ff',
                                    borderRadius: '8px',
                                    border: '2px dashed #9B59B6'
                                }}>
                                    <TextField
                                        size="small"
                                        placeholder="New step description"
                                        value={newStepDescription}
                                        onChange={(e) => {
                                            setNewStepDescription(e.target.value);
                                            setNewStepTitle(e.target.value);
                                        }}
                                        multiline
                                        rows={2}
                                        fullWidth
                                        sx={{ mb: 1 }}
                                    />
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            onClick={handleAddStep}
                                            disabled={!newStepTitle.trim()}
                                            sx={{
                                                backgroundColor: '#2B776E',
                                                textTransform: 'none',
                                                fontSize: '0.75rem'
                                            }}
                                        >
                                            Add
                                        </Button>
                                        <Button
                                            size="small"
                                            onClick={() => {
                                                setIsAddingStep(false);
                                                setNewStepTitle('');
                                                setNewStepDescription('');
                                            }}
                                            sx={{
                                                textTransform: 'none',
                                                fontSize: '0.75rem'
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </Box>
                                </Box>
                            ) : (
                                <Button
                                    startIcon={<Add sx={{ fontSize: 16 }} />}
                                    onClick={() => setIsAddingStep(true)}
                                    sx={{
                                        textTransform: 'none',
                                        color: '#9B59B6',
                                        justifyContent: 'flex-start',
                                        fontSize: '0.8rem',
                                        py: 0.5,
                                        '&:hover': {
                                            backgroundColor: 'rgba(155, 89, 182, 0.08)'
                                        }
                                    }}
                                >
                                    Add step
                                </Button>
                            )}
                        </Box>
                    </Box>

                    {/* Actions Footer */}
                    {showActions && planState === 'completed' && (
                        <Box sx={{
                            borderTop: '1px solid #E5E5E5',
                            p: 2.5,
                            pt: 2,
                            backgroundColor: '#FAFAFA'
                        }}>
                            <Typography sx={{
                                fontSize: '0.85rem',
                                color: '#666',
                                mb: 1.5,
                                fontFamily: 'Inter, sans-serif'
                            }}>
                                I will run these actions
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                <Button
                                    variant="contained"
                                    onClick={onRun}
                                    sx={{
                                        backgroundColor: '#2B776E',
                                        color: 'white',
                                        textTransform: 'none',
                                        fontFamily: 'Inter, sans-serif',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        px: 4,
                                        py: 1,
                                        borderRadius: '8px',
                                        '&:hover': {
                                            backgroundColor: '#1D5C54'
                                        }
                                    }}
                                >
                                    Run
                                </Button>
                                <Tooltip title="Regenerate plan">
                                    <IconButton
                                        onClick={onRegenerate}
                                        sx={{
                                            color: '#888',
                                            border: '1px solid #E5E5E5',
                                            borderRadius: '8px',
                                            p: 1,
                                            '&:hover': {
                                                color: '#2B776E',
                                                borderColor: '#2B776E'
                                            }
                                        }}
                                    >
                                        <Refresh sx={{ fontSize: 20 }} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                    )}
                </Box>
            )}
        </Box>
    );
};

export default EditablePlan;
