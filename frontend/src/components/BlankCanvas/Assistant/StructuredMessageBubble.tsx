import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Avatar,
    Chip,
    Card,
    CardContent,
    LinearProgress,
    Button,
    IconButton,
    Collapse,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
    Paper
} from "@mui/material";
import {
    PlayArrow,
    CheckCircle,
    Schedule,
    ExpandMore,
    ExpandLess,
    Download,
    Lightbulb,
    Build,
    Rocket,
    Visibility
} from '@mui/icons-material';

interface StructuredMessageProps {
    sender: string;
    message: string;
    model?: string;
    timestamp?: string;
    structuredResponse?: {
        thinking?: {
            content: string;
            duration?: string;
            completed: boolean;
        };
        planning?: {
            goal: string;
            steps: Array<{
                id: string;
                title: string;
                description: string;
                completed: boolean;
            }>;
            completed: boolean;
        };
        execution?: {
            agent: string;
            task: string;
            approach: string[];
            completed: boolean;
        };
        results?: {
            title: string;
            content: string;
            features: Array<{
                category: string;
                items: string[];
            }>;
            completed: boolean;
        };
        actions?: Array<{
            label: string;
            icon: string;
            action: string;
        }>;
    };
}

const StructuredMessageBubble: React.FC<StructuredMessageProps> = ({
    sender,
    message,
    model,
    timestamp,
    structuredResponse
}) => {
    const isUser = sender === "user";
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['thinking']));
    const [currentStep, setCurrentStep] = useState(0);

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const toggleSection = (section: string) => {
        const newExpanded = new Set(expandedSections);
        if (newExpanded.has(section)) {
            newExpanded.delete(section);
        } else {
            newExpanded.add(section);
        }
        setExpandedSections(newExpanded);
    };

    const getIcon = (iconName: string) => {
        const icons: { [key: string]: React.ReactElement } = {
            'download': <Download />,
            'lightbulb': <Lightbulb />,
            'build': <Build />,
            'rocket': <Rocket />,
            'visibility': <Visibility />
        };
        return icons[iconName] || <Lightbulb />;
    };

    // Simulate step progression
    useEffect(() => {
        if (structuredResponse?.planning?.steps && !structuredResponse.planning.completed) {
            const interval = setInterval(() => {
                setCurrentStep(prev => {
                    const maxSteps = structuredResponse.planning?.steps.length || 0;
                    return prev < maxSteps - 1 ? prev + 1 : prev;
                });
            }, 2000);
            return () => clearInterval(interval);
        }
    }, [structuredResponse?.planning]);

    if (isUser) {
        return (
            <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                <Box
                    sx={{
                        p: 1.5,
                        backgroundColor: "#f9f9f9",
                        borderRadius: "8px",
                        maxWidth: "100%",
                        boxShadow: "0px 1px 5px rgba(0,0,0,0.1)",
                        whiteSpace: "pre-line",
                        fontSize: "14px",
                        display: "flex",
                        gap: 1,
                        position: "relative",
                        border: "1px solid #e0e0e0"
                    }}
                >
                    <Avatar sx={{
                        width: 30,
                        height: 30,
                        fontSize: 12,
                        backgroundColor: "#2B776E",
                        fontFamily: "Space Grotesk, sans-serif"
                    }}>
                        U
                    </Avatar>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                        <Typography sx={{
                            fontSize: "14px",
                            width: "250px",
                            fontFamily: "Inter, sans-serif",
                            lineHeight: 1.5,
                            color: "#333"
                        }}>
                            {message}
                        </Typography>
                        {timestamp && (
                            <Typography variant="caption" sx={{
                                color: "#999",
                                fontSize: "11px",
                                fontFamily: "Inter, sans-serif"
                            }}>
                                {formatTime(timestamp)}
                            </Typography>
                        )}
                    </Box>
                </Box>
            </Box>
        );
    }

    if (!structuredResponse) {
        // Fallback to regular message bubble
        return (
            <Box sx={{ display: "flex", justifyContent: "flex-start", mb: 2 }}>
                <Box
                    sx={{
                        p: 1.5,
                        backgroundColor: "#f9f9f9",
                        borderRadius: "8px",
                        maxWidth: "100%",
                        boxShadow: "0px 1px 5px rgba(0,0,0,0.1)",
                        whiteSpace: "pre-line",
                        fontSize: "14px",
                        display: "flex",
                        gap: 1,
                        position: "relative",
                        border: "1px solid #e0e0e0"
                    }}
                >
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                        <Typography sx={{
                            fontSize: "14px",
                            width: "250px",
                            fontFamily: "Inter, sans-serif",
                            lineHeight: 1.5,
                            color: "#333"
                        }}>
                            {message}
                        </Typography>
                        {model && (
                            <Chip
                                label={model}
                                size="small"
                                sx={{
                                    fontSize: "10px",
                                    height: "20px",
                                    backgroundColor: "#2B776E",
                                    color: "white",
                                    fontFamily: "Inter, sans-serif",
                                    fontWeight: 500
                                }}
                            />
                        )}
                        {timestamp && (
                            <Typography variant="caption" sx={{
                                color: "#999",
                                fontSize: "11px",
                                fontFamily: "Inter, sans-serif"
                            }}>
                                {formatTime(timestamp)}
                            </Typography>
                        )}
                    </Box>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ display: "flex", justifyContent: "flex-start", mb: 2 }}>
            <Box sx={{ width: "100%", maxWidth: "400px" }}>
                {/* Thinking Phase */}
                {structuredResponse.thinking && (
                    <Card sx={{
                        mb: 2,
                        border: "1px solid #e0e0e0",
                        borderRadius: "8px",
                        backgroundColor: "rgba(251, 251, 251, 1)",
                        boxShadow: "none"
                    }}>
                        <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <CheckCircle sx={{ color: "rgba(43, 119, 110, 1)", fontSize: 24 }} />
                                    <Typography variant="subtitle2" sx={{
                                        fontWeight: 700,
                                        color: "#333",
                                        fontFamily: "Space Grotesk, sans-serif",
                                        fontSize: "1rem"
                                    }}>
                                        Thinking
                                    </Typography>
                                </Box>
                                <IconButton
                                    size="small"
                                    onClick={() => toggleSection('thinking')}
                                    sx={{ p: 0.5 }}
                                >
                                    {expandedSections.has('thinking') ? <ExpandLess /> : <ExpandMore />}
                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "1rem",
                                fontWeight: 700,
                                color: "rgba(157, 161, 164, 1)",
                                mb: 1
                            }}>
                                Completed in: {structuredResponse.thinking.duration || "2 minutes"}
                            </Typography>

                            <Divider sx={{ mb: 2, borderColor: "#e0e0e0" }} />

                            <Collapse in={expandedSections.has('thinking')}>
                                <Box sx={{ position: "relative" }}>
                                    <Box sx={{
                                        position: "absolute",
                                        left: 0,
                                        top: 0,
                                        bottom: 0,
                                        width: "3px",
                                        backgroundColor: "#2B776E",
                                        borderRadius: "2px"
                                    }} />
                                    <Typography variant="body2" sx={{
                                        fontFamily: "Inter, sans-serif",
                                        fontSize: "0.875rem",
                                        fontWeight: 400,
                                        color: "rgba(121, 121, 121, 1)",
                                        lineHeight: 1.6,
                                        pl: 2
                                    }}>
                                        {structuredResponse.thinking.content}
                                    </Typography>
                                </Box>
                            </Collapse>
                        </CardContent>
                    </Card>
                )}

                {/* Planning Phase */}
                {structuredResponse.planning && (
                    <Card sx={{
                        mb: 2,
                        border: "1px solid #e0e0e0",
                        borderRadius: "8px",
                        backgroundColor: "rgba(251, 251, 251, 1)",
                        boxShadow: "none"
                    }}>
                        <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <CheckCircle sx={{ color: "rgba(43, 119, 110, 1)", fontSize: 24 }} />
                                    <Typography variant="subtitle2" sx={{
                                        fontWeight: 700,
                                        color: "#333",
                                        fontFamily: "Space Grotesk, sans-serif",
                                        fontSize: "1rem"
                                    }}>
                                        Plan
                                    </Typography>
                                </Box>
                                <IconButton
                                    size="small"
                                    onClick={() => toggleSection('planning')}
                                    sx={{ p: 0.5 }}
                                >
                                    {expandedSections.has('planning') ? <ExpandLess /> : <ExpandMore />}
                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "1rem",
                                fontWeight: 700,
                                color: "rgba(157, 161, 164, 1)",
                                mb: 1
                            }}>
                                Completed in: 2 minutes
                            </Typography>

                            <Divider sx={{ mb: 2, borderColor: "#e0e0e0" }} />

                            <Typography variant="body2" sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.875rem",
                                color: "#333",
                                fontWeight: 500,
                                mb: 2
                            }}>
                                {structuredResponse.planning.goal}
                            </Typography>

                            <Collapse in={expandedSections.has('planning')}>
                                <List dense>
                                    {structuredResponse.planning.steps.map((step, index) => (
                                        <ListItem key={step.id} sx={{ px: 0 }}>
                                            <ListItemIcon sx={{ minWidth: 32 }}>
                                                {step.completed || index <= currentStep ? (
                                                    <CheckCircle sx={{ color: "#4caf50", fontSize: 16 }} />
                                                ) : (
                                                    <Box sx={{
                                                        width: 16,
                                                        height: 16,
                                                        borderRadius: "50%",
                                                        border: "2px solid #e0e0e0",
                                                        backgroundColor: index === currentStep ? "#2B776E" : "transparent"
                                                    }} />
                                                )}
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography variant="body2" sx={{
                                                        fontFamily: "Inter, sans-serif",
                                                        fontSize: "0.875rem",
                                                        fontWeight: 500,
                                                        color: "#333"
                                                    }}>
                                                        {step.title}
                                                    </Typography>
                                                }
                                                secondary={
                                                    <Typography variant="body2" sx={{
                                                        fontFamily: "Inter, sans-serif",
                                                        fontSize: "0.8rem",
                                                        color: "#666",
                                                        lineHeight: 1.4
                                                    }}>
                                                        {step.description}
                                                    </Typography>
                                                }
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Collapse>

                            {!structuredResponse.planning.completed && (
                                <Box sx={{ mt: 2 }}>
                                    <Button
                                        variant="contained"
                                        startIcon={<PlayArrow />}
                                        size="small"
                                        sx={{
                                            backgroundColor: "#2B776E",
                                            '&:hover': { backgroundColor: "#24685F" },
                                            textTransform: 'none',
                                            fontFamily: "Space Grotesk, sans-serif",
                                            fontWeight: 500,
                                            borderRadius: '6px'
                                        }}
                                    >
                                        Run
                                    </Button>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Execution Phase */}
                {structuredResponse.execution && (
                    <Card sx={{
                        mb: 2,
                        border: "1px solid #e0e0e0",
                        borderRadius: "8px",
                        backgroundColor: "#f8f9fa"
                    }}>
                        <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <CheckCircle sx={{ color: "rgba(43, 119, 110, 1)", fontSize: 24 }} />
                                    <Typography variant="subtitle2" sx={{
                                        fontWeight: 700,
                                        color: "#333",
                                        fontFamily: "Space Grotesk, sans-serif",
                                        fontSize: "1rem"
                                    }}>
                                        Selecting Agent
                                    </Typography>
                                </Box>
                                <IconButton
                                    size="small"
                                    onClick={() => toggleSection('execution')}
                                    sx={{ p: 0.5 }}
                                >
                                    {expandedSections.has('execution') ? <ExpandLess /> : <ExpandMore />}
                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "1rem",
                                fontWeight: 700,
                                color: "rgba(157, 161, 164, 1)",
                                mb: 1
                            }}>
                                Designer
                            </Typography>

                            <Divider sx={{ mb: 2, borderColor: "#e0e0e0" }} />

                            <Collapse in={expandedSections.has('execution')}>

                                <Typography variant="body2" sx={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.875rem",
                                    color: "#333",
                                    fontWeight: 500,
                                    mb: 1
                                }}>
                                    {structuredResponse.execution.agent}
                                </Typography>

                                <Typography variant="body2" sx={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.875rem",
                                    color: "#666",
                                    mb: 2
                                }}>
                                    {structuredResponse.execution.task}
                                </Typography>

                                <Typography variant="body2" sx={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.875rem",
                                    color: "#333",
                                    fontWeight: 500,
                                    mb: 1
                                }}>
                                    Implementation Approach:
                                </Typography>

                                <List dense>
                                    {structuredResponse.execution.approach.map((item, index) => (
                                        <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                                            <ListItemIcon sx={{ minWidth: 24 }}>
                                                <Box sx={{
                                                    width: 6,
                                                    height: 6,
                                                    borderRadius: "50%",
                                                    backgroundColor: "#2B776E"
                                                }} />
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography variant="body2" sx={{
                                                        fontFamily: "Inter, sans-serif",
                                                        fontSize: "0.8rem",
                                                        color: "#666",
                                                        lineHeight: 1.4
                                                    }}>
                                                        {item}
                                                    </Typography>
                                                }
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Collapse>
                        </CardContent>
                    </Card>
                )}

                {/* Results Phase */}
                {structuredResponse.results && (
                    <Card sx={{
                        mb: 2,
                        border: "1px solid #e0e0e0",
                        borderRadius: "8px",
                        backgroundColor: "#f8f9fa"
                    }}>
                        <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <CheckCircle sx={{ color: "rgba(43, 119, 110, 1)", fontSize: 24 }} />
                                    <Typography variant="subtitle2" sx={{
                                        fontWeight: 700,
                                        color: "#333",
                                        fontFamily: "Space Grotesk, sans-serif",
                                        fontSize: "1rem"
                                    }}>
                                        {structuredResponse.results.title}
                                    </Typography>
                                </Box>
                                <IconButton
                                    size="small"
                                    onClick={() => toggleSection('results')}
                                    sx={{ p: 0.5 }}
                                >
                                    {expandedSections.has('results') ? <ExpandLess /> : <ExpandMore />}
                                </IconButton>
                            </Box>

                            <Typography variant="body2" sx={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "1rem",
                                fontWeight: 700,
                                color: "rgba(157, 161, 164, 1)",
                                mb: 1
                            }}>
                                Took 1 min 13 sec
                            </Typography>

                            <Divider sx={{ mb: 2, borderColor: "#e0e0e0" }} />

                            <Collapse in={expandedSections.has('results')}>

                                <Typography variant="body2" sx={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.875rem",
                                    color: "#666",
                                    lineHeight: 1.5,
                                    mb: 2
                                }}>
                                    {structuredResponse.results.content}
                                </Typography>

                                {structuredResponse.results.features.map((feature, index) => (
                                    <Box key={index} sx={{ mb: 2 }}>
                                        <Typography variant="body2" sx={{
                                            fontFamily: "Inter, sans-serif",
                                            fontSize: "0.875rem",
                                            fontWeight: 500,
                                            color: "#333",
                                            mb: 1
                                        }}>
                                            {feature.category}:
                                        </Typography>
                                        <List dense>
                                            {feature.items.map((item, itemIndex) => (
                                                <ListItem key={itemIndex} sx={{ px: 0, py: 0.5 }}>
                                                    <ListItemIcon sx={{ minWidth: 24 }}>
                                                        <CheckCircle sx={{ color: "#4caf50", fontSize: 14 }} />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary={
                                                            <Typography variant="body2" sx={{
                                                                fontFamily: "Inter, sans-serif",
                                                                fontSize: "0.8rem",
                                                                color: "#666",
                                                                lineHeight: 1.4
                                                            }}>
                                                                {item}
                                                            </Typography>
                                                        }
                                                    />
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Box>
                                ))}
                            </Collapse>
                        </CardContent>
                    </Card>
                )}

                {/* Action Buttons */}
                {structuredResponse.actions && (
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
                        {structuredResponse.actions.map((action, index) => (
                            <Button
                                key={index}
                                variant="outlined"
                                startIcon={getIcon(action.icon)}
                                size="small"
                                sx={{
                                    textTransform: 'none',
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.8rem",
                                    borderColor: "#e0e0e0",
                                    color: "#666",
                                    borderRadius: '6px',
                                    '&:hover': {
                                        borderColor: "#2B776E",
                                        color: "#2B776E"
                                    }
                                }}
                            >
                                {action.label}
                            </Button>
                        ))}
                    </Box>
                )}

                {/* Model and Timestamp */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}>
                    {model && (
                        <Chip
                            label={model}
                            size="small"
                            sx={{
                                fontSize: "10px",
                                height: "20px",
                                backgroundColor: "#2B776E",
                                color: "white",
                                fontFamily: "Inter, sans-serif",
                                fontWeight: 500
                            }}
                        />
                    )}
                    {timestamp && (
                        <Typography variant="caption" sx={{
                            color: "#999",
                            fontSize: "11px",
                            fontFamily: "Inter, sans-serif"
                        }}>
                            {formatTime(timestamp)}
                        </Typography>
                    )}
                </Box>
            </Box>
        </Box>
    );
};

export default StructuredMessageBubble;
