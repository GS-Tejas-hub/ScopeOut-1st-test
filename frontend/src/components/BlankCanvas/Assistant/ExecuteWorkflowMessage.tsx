import React, { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Chip,
    Button,
    Menu,
    MenuItem,
    IconButton,
    Divider,
    List,
    ListItem,
    ListItemText,
} from '@mui/material';
import {
    ExpandMore,
    ExpandLess,
    CheckCircle,
    Psychology,
    ListAlt,
    Build,
    Refresh,
    PlayArrow,
    ArrowBack,
    ArrowForward,
} from '@mui/icons-material';
import { ExecuteAiResponse } from '../../../api/ai';

interface ExecuteWorkflowMessageProps {
    data: ExecuteAiResponse;
}

const ExecuteWorkflowMessage: React.FC<ExecuteWorkflowMessageProps> = ({ data }) => {
    const { thinking, plan, executedSteps, phase, currentStep, totalSteps } = data;
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['thinking', 'plan']));
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [currentScreenIndex, setCurrentScreenIndex] = useState(0);

    const toggleSection = (section: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(section)) {
            newExpanded.delete(section);
        } else {
            newExpanded.add(section);
        }
        setExpandedSections(newExpanded);
    };

    const handleRunMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleRunMenuClose = () => {
        setAnchorEl(null);
    };

    const isCompleted = (sectionPhase: string) => {
        if (phase === 'complete') return true;
        if (sectionPhase === 'thinking' && (phase === 'planning' || phase === 'executing' || phase === 'complete')) return true;
        if (sectionPhase === 'planning' && (phase === 'executing' || phase === 'complete')) return true;
        if (sectionPhase === 'executing' && phase === 'complete') return true;
        return false;
    };

    // Extract agent information from executed steps
    const getAgentInfo = () => {
        if (!executedSteps || executedSteps.length === 0) return null;
        // Look for agent information in the first executed step
        const firstStep = executedSteps[0];
        if (firstStep.output) {
            // Try to extract agent name and description from output
            const output = firstStep.output;
            const agentMatch = output.match(/(?:Agent|DesignAgent|CodeAgent|PlanningAgent|ExecutionAgent)[:\s]*(.+?)(?:\n|$)/i);
            if (agentMatch) {
                const agentName = agentMatch[0].split(':')[0].trim();
                const description = output.split('\n').find(line => line.trim() && !line.includes('Agent')) || output.substring(0, 200);
                const approachLines = output.split('\n').filter(line => 
                    line.trim() && 
                    !line.includes('Agent') && 
                    (line.includes('I\'ll') || line.includes('approach') || line.includes('Implementation') || line.includes('•') || line.includes('-'))
                ).slice(0, 6);
                
                return {
                    name: agentName,
                    description: description.trim(),
                    approach: approachLines.map(line => line.replace(/^[•\-\*]\s*/, '').trim())
                };
            }
            // Fallback: use first step as agent info
            return {
                name: 'DesignAgent',
                description: output.split('\n')[0] || output.substring(0, 200),
                approach: output.split('\n').slice(1, 6).filter(line => line.trim())
            };
        }
        return null;
    };

    // Extract visual output (HTML/CSS) from executed steps
    const getVisualOutput = () => {
        if (!executedSteps || executedSteps.length === 0) return null;
        // Look for HTML in executed steps
        for (const step of executedSteps) {
            if (step.output) {
                // Check if output contains HTML
                if (step.output.includes('<html') || step.output.includes('<!DOCTYPE') || step.output.includes('<div')) {
                    // Extract HTML content
                    const htmlMatch = step.output.match(/<html[\s\S]*<\/html>/i) || 
                                    step.output.match(/<!DOCTYPE[\s\S]*<\/html>/i) ||
                                    step.output.match(/<div[\s\S]*<\/div>/i);
                    if (htmlMatch) {
                        return htmlMatch[0];
                    }
                    // If no full HTML, wrap the content
                    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Generated UI</title></head><body>${step.output}</body></html>`;
                }
            }
        }
        return null;
    };

    // Extract features from executed steps
    const getFeatures = () => {
        if (!executedSteps || executedSteps.length === 0) return null;
        // Look for features list in all executed steps
        const allFeatures: Array<{ category: string; items: string[] }> = [];
        
        executedSteps.forEach((step, idx) => {
            const output = step.output;
            if (output) {
                // Try to extract features by category
                const categoryMatch = output.match(/([A-Z][^:]+):\s*\n((?:[•\-\*].+\n?)+)/g);
                if (categoryMatch) {
                    categoryMatch.forEach(match => {
                        const lines = match.split('\n');
                        const category = lines[0].replace(':', '').trim();
                        const items = lines.slice(1).filter(line => line.trim()).map(line => line.replace(/^[•\-\*]\s*/, '').trim());
                        if (items.length > 0) {
                            allFeatures.push({ category, items });
                        }
                    });
                }
            }
        });
        
        return allFeatures.length > 0 ? allFeatures : null;
    };

    const agentInfo = getAgentInfo();
    const visualOutput = getVisualOutput();
    const features = getFeatures();
    const totalScreens = visualOutput ? 5 : 0; // Default to 5 screens if visual output exists

    return (
        <Box sx={{ maxWidth: '100%', mt: 1 }}>
            {/* Thinking Section */}
            {thinking && (
                <Paper
                    sx={{
                        mb: 2,
                        border: '1px solid #e0e0e0',
                        borderRadius: '8px',
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        sx={{
                            p: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                            backgroundColor: expandedSections.has('thinking') ? '#f5f5f5' : 'transparent',
                        }}
                        onClick={() => toggleSection('thinking')}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Psychology sx={{ color: '#2B776E' }} />
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ fontFamily: 'Inter, sans-serif' }}>
                                Thinking
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {isCompleted('thinking') && (
                                <>
                                    <CheckCircle sx={{ color: '#4caf50', fontSize: 20 }} />
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                        Completed in: 2 minutes
                                    </Typography>
                                </>
                            )}
                            {expandedSections.has('thinking') ? <ExpandLess /> : <ExpandMore />}
                        </Box>
                    </Box>
                    {expandedSections.has('thinking') && (
                        <Box sx={{ p: 2, pt: 0 }}>
                            <Typography
                                variant="body2"
                                sx={{
                                    whiteSpace: 'pre-wrap',
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.875rem',
                                    lineHeight: 1.6,
                                    color: '#333',
                                }}
                            >
                                {thinking}
                            </Typography>
                        </Box>
                    )}
                </Paper>
            )}

            {/* Plan Section */}
            {plan && plan.length > 0 && (
                <Paper
                    sx={{
                        mb: 2,
                        border: '1px solid #e0e0e0',
                        borderRadius: '8px',
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        sx={{
                            p: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                            backgroundColor: expandedSections.has('plan') ? '#f5f5f5' : 'transparent',
                        }}
                        onClick={() => toggleSection('plan')}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ListAlt sx={{ color: '#2B776E' }} />
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ fontFamily: 'Inter, sans-serif' }}>
                                Plan
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {isCompleted('planning') && (
                                <>
                                    <CheckCircle sx={{ color: '#4caf50', fontSize: 20 }} />
                                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                        Completed In: 2 minutes
                                    </Typography>
                                </>
                            )}
                            {expandedSections.has('plan') ? <ExpandLess /> : <ExpandMore />}
                        </Box>
                    </Box>
                    {expandedSections.has('plan') && (
                        <Box sx={{ p: 2, pt: 0 }}>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.875rem',
                                    mb: 2,
                                    color: '#333',
                                }}
                            >
                                Create a comprehensive food delivery app UI design with HTML/CSS
                            </Typography>
                            <List sx={{ mb: 2 }}>
                                {plan.map((step, idx) => (
                                    <ListItem key={idx} sx={{ px: 0, py: 0.5 }}>
                                        <ListItemText
                                            primary={
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        fontFamily: 'Inter, sans-serif',
                                                        fontSize: '0.875rem',
                                                        color: '#333',
                                                    }}
                                                >
                                                    <strong>Step {idx + 1}:</strong> {step.title}
                                                </Typography>
                                            }
                                            secondary={
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        fontFamily: 'Inter, sans-serif',
                                                        fontSize: '0.8rem',
                                                        color: '#666',
                                                        mt: 0.5,
                                                    }}
                                                >
                                                    {step.desc}
                                                </Typography>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Button
                                    variant="contained"
                                    startIcon={<PlayArrow />}
                                    onClick={handleRunMenuOpen}
                                    sx={{
                                        backgroundColor: '#2B776E',
                                        color: 'white',
                                        textTransform: 'none',
                                        fontFamily: 'Inter, sans-serif',
                                        '&:hover': {
                                            backgroundColor: '#1f5a52',
                                        },
                                    }}
                                >
                                    I will run these actions
                                </Button>
                                <Menu
                                    anchorEl={anchorEl}
                                    open={Boolean(anchorEl)}
                                    onClose={handleRunMenuClose}
                                >
                                    <MenuItem onClick={handleRunMenuClose}>Run</MenuItem>
                                </Menu>
                                <IconButton size="small" sx={{ color: '#666' }}>
                                    <Refresh />
                                </IconButton>
                            </Box>
                        </Box>
                    )}
                </Paper>
            )}

            {/* Selecting Agent Section */}
            {agentInfo && (phase === 'executing' || phase === 'complete') && (
                <Paper
                    sx={{
                        mb: 2,
                        border: '1px solid #e0e0e0',
                        borderRadius: '8px',
                        overflow: 'hidden',
                    }}
                >
                    <Box sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ fontFamily: 'Inter, sans-serif' }}>
                                Selecting agent
                            </Typography>
                            {isCompleted('executing') && (
                                <CheckCircle sx={{ color: '#4caf50', fontSize: 20 }} />
                            )}
                        </Box>
                        <Box sx={{ mb: 2 }}>
                            <Typography
                                variant="body2"
                                fontWeight="bold"
                                sx={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.875rem',
                                    color: '#2B776E',
                                    mb: 1,
                                }}
                            >
                                {agentInfo.name}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.875rem',
                                    color: '#333',
                                    mb: 1.5,
                                }}
                            >
                                {agentInfo.description}
                            </Typography>
                            <Typography
                                variant="body2"
                                fontWeight="bold"
                                sx={{
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '0.875rem',
                                    color: '#333',
                                    mb: 0.5,
                                }}
                            >
                                Implementation Approach:
                            </Typography>
                            {agentInfo.approach && agentInfo.approach.length > 0 && (
                                <List sx={{ pl: 2 }}>
                                    {agentInfo.approach.map((item, idx) => (
                                        <ListItem key={idx} sx={{ py: 0.25, px: 0 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontFamily: 'Inter, sans-serif',
                                                    fontSize: '0.875rem',
                                                    color: '#666',
                                                }}
                                            >
                                                • {item.trim()}
                                            </Typography>
                                        </ListItem>
                                    ))}
                                </List>
                            )}
                        </Box>
                    </Box>
                </Paper>
            )}

            {/* Visual Output Section */}
            {visualOutput && phase === 'complete' && (
                <Paper
                    sx={{
                        mb: 2,
                        border: '1px solid #e0e0e0',
                        borderRadius: '8px',
                        overflow: 'hidden',
                    }}
                >
                    <Box sx={{ p: 2 }}>
                        <Box sx={{ 
                            display: 'flex', 
                            justifyContent: 'center',
                            alignItems: 'center',
                            mb: 2,
                            position: 'relative',
                        }}>
                            <Box
                                sx={{
                                    width: '280px',
                                    height: '600px',
                                    border: '8px solid #333',
                                    borderRadius: '24px',
                                    overflow: 'hidden',
                                    backgroundColor: '#fff',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                                }}
                            >
                                <iframe
                                    srcDoc={visualOutput}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        border: 'none',
                                    }}
                                    title="Generated UI"
                                />
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                Took 1min 13 sec
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <IconButton
                                    size="small"
                                    onClick={() => setCurrentScreenIndex(prev => Math.max(0, prev - 1))}
                                    disabled={currentScreenIndex === 0}
                                >
                                    <ArrowBack />
                                </IconButton>
                                <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                                    {currentScreenIndex + 1} / {totalScreens}
                                </Typography>
                                <IconButton
                                    size="small"
                                    onClick={() => setCurrentScreenIndex(prev => Math.min(totalScreens - 1, prev + 1))}
                                    disabled={currentScreenIndex === totalScreens - 1}
                                >
                                    <ArrowForward />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>
                </Paper>
            )}

            {/* Key Features Delivered Section */}
            {phase === 'complete' && features && features.length > 0 && (
                <Paper
                    sx={{
                        mb: 2,
                        border: '1px solid #e0e0e0',
                        borderRadius: '8px',
                        overflow: 'hidden',
                    }}
                >
                    <Box sx={{ p: 2 }}>
                        <Typography
                            variant="subtitle1"
                            fontWeight="bold"
                            sx={{
                                fontFamily: 'Inter, sans-serif',
                                mb: 2,
                            }}
                        >
                            Key Features Delivered
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {features.map((featureCategory, idx) => (
                                <Box key={idx}>
                                    <Typography
                                        variant="body2"
                                        fontWeight="bold"
                                        sx={{
                                            fontFamily: 'Inter, sans-serif',
                                            fontSize: '0.875rem',
                                            color: '#2B776E',
                                            mb: 1,
                                        }}
                                    >
                                        {featureCategory.category}:
                                    </Typography>
                                    <Box
                                        sx={{
                                            pl: 2,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 0.5,
                                        }}
                                    >
                                        {featureCategory.items.map((item, itemIdx) => (
                                            <Typography
                                                key={itemIdx}
                                                variant="body2"
                                                sx={{
                                                    fontFamily: 'Inter, sans-serif',
                                                    fontSize: '0.8rem',
                                                    color: '#666',
                                                }}
                                            >
                                                • {item}
                                            </Typography>
                                        ))}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                </Paper>
            )}

            {/* Completion Message */}
            {phase === 'complete' && (
                <Box sx={{ mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
                    <Typography
                        variant="body2"
                        sx={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '0.875rem',
                            color: '#333',
                            mb: 2,
                        }}
                    >
                        The current task has been completed
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            variant="outlined"
                            size="small"
                            sx={{
                                textTransform: 'none',
                                fontFamily: 'Inter, sans-serif',
                                borderColor: '#2B776E',
                                color: '#2B776E',
                            }}
                        >
                            Improve metrics
                        </Button>
                        <Button
                            variant="outlined"
                            size="small"
                            sx={{
                                textTransform: 'none',
                                fontFamily: 'Inter, sans-serif',
                                borderColor: '#2B776E',
                                color: '#2B776E',
                            }}
                        >
                            Download report
                        </Button>
                        <Button
                            variant="outlined"
                            size="small"
                            sx={{
                                textTransform: 'none',
                                fontFamily: 'Inter, sans-serif',
                                borderColor: '#2B776E',
                                color: '#2B776E',
                            }}
                        >
                            Generate more ideas
                        </Button>
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default ExecuteWorkflowMessage;
