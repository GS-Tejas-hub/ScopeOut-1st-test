import { useState, useRef, useEffect } from 'react';
import {
    Box,
    Typography,
    IconButton,
    Collapse,
    Chip,
    Button,
    LinearProgress,
    Skeleton,
} from '@mui/material';
import {
    ExpandLess,
    ExpandMore,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    AccessTime,
    Lightbulb,
    Download,
    Rocket,
    Build,
} from '@mui/icons-material';

interface DesignResultCardProps {
    // Design agent info
    agentTitle?: string;
    designTitle: string;
    designDescription: string;
    implementationApproach: string[];

    // Generated HTML pages (can be multiple)
    htmlPages: Array<{
        title: string;
        content: string;
    }>;

    // Features delivered
    featuresDelivered: Array<{
        category: string;
        items: string[];
    }>;

    // Summary
    summaryText: string;

    // Status
    isComplete: boolean;
    timeTaken?: string;

    // Loading state
    isLoading?: boolean;
    progress?: number;

    // Callbacks
    onImproveMetrics?: () => void;
    onDownloadReport?: () => void;
    onGenerateMoreIdeas?: () => void;
}

const DesignResultCard: React.FC<DesignResultCardProps> = ({
    agentTitle = "Design Agent",
    designTitle,
    designDescription,
    implementationApproach,
    htmlPages,
    featuresDelivered,
    summaryText,
    isComplete,
    timeTaken,
    isLoading = false,
    progress = 0,
    onImproveMetrics,
    onDownloadReport,
    onGenerateMoreIdeas,
}) => {
    const [isAgentExpanded, setIsAgentExpanded] = useState(true);
    const [isFeaturesExpanded, setIsFeaturesExpanded] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    // Update iframe content when page changes
    useEffect(() => {
        if (iframeRef.current && htmlPages[currentPage]?.content) {
            const iframe = iframeRef.current;
            const doc = iframe.contentDocument || iframe.contentWindow?.document;
            if (doc) {
                doc.open();
                doc.write(htmlPages[currentPage].content);
                doc.close();
            }
        }
    }, [currentPage, htmlPages]);

    const handlePrevPage = () => {
        setCurrentPage(prev => Math.max(0, prev - 1));
    };

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(htmlPages.length - 1, prev + 1));
    };

    // Loading state
    if (isLoading) {
        return (
            <Box sx={{ width: '100%', maxWidth: '500px' }}>
                {/* Selecting agent header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Build sx={{ fontSize: 18, color: '#666' }} />
                    <Typography sx={{
                        fontSize: '0.9rem',
                        color: '#666',
                        fontFamily: 'Inter, sans-serif',
                    }}>
                        Selecting agent
                    </Typography>
                </Box>

                {/* Loading skeleton */}
                <Box sx={{
                    border: '2px solid #9B59B6',
                    borderRadius: '16px',
                    p: 2,
                    backgroundColor: '#FFFFFF',
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Skeleton variant="circular" width={24} height={24} />
                        <Skeleton variant="text" width={100} />
                    </Box>
                    <Skeleton variant="text" width="80%" />
                    <Skeleton variant="text" width="60%" />
                    <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                            mt: 2,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#E0E0E0',
                            '& .MuiLinearProgress-bar': {
                                backgroundColor: '#2B776E',
                            }
                        }}
                    />
                    <Typography sx={{
                        fontSize: '0.75rem',
                        color: '#666',
                        mt: 1,
                        textAlign: 'center',
                    }}>
                        Generating design... {progress}%
                    </Typography>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: 2 }}>

            {/* ============================================ */}
            {/* SECTION 1: Selecting Agent + Design Agent Card */}
            {/* ============================================ */}
            <Box>
                {/* Selecting agent header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <Build sx={{ fontSize: 18, color: '#666' }} />
                    <Typography sx={{
                        fontSize: '0.9rem',
                        color: '#666',
                        fontFamily: 'Inter, sans-serif',
                    }}>
                        Selecting agent
                    </Typography>
                </Box>

                {/* Design Agent Card */}
                <Box sx={{
                    border: '2px solid #9B59B6',
                    borderRadius: '16px',
                    backgroundColor: '#FFFFFF',
                    overflow: 'hidden',
                }}>
                    {/* Agent Header */}
                    <Box
                        onClick={() => setIsAgentExpanded(!isAgentExpanded)}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            p: 2,
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: '#FAFAFA' },
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <CheckCircle sx={{ color: '#2B776E', fontSize: 24 }} />
                            <Chip
                                label={agentTitle}
                                size="small"
                                sx={{
                                    backgroundColor: '#E8F5F3',
                                    color: '#2B776E',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    fontFamily: 'Space Grotesk, sans-serif',
                                }}
                            />
                        </Box>
                        <IconButton size="small">
                            {isAgentExpanded ? <ExpandLess /> : <ExpandMore />}
                        </IconButton>
                    </Box>

                    <Collapse in={isAgentExpanded}>
                        <Box sx={{ px: 2, pb: 2 }}>
                            {/* Design Title */}
                            <Typography sx={{
                                fontWeight: 700,
                                fontSize: '1rem',
                                color: '#333',
                                fontFamily: 'Space Grotesk, sans-serif',
                                mb: 1.5,
                            }}>
                                {designTitle}
                            </Typography>

                            {/* Description */}
                            <Box sx={{
                                pl: 2,
                                borderLeft: '3px solid #2B776E',
                                mb: 2,
                            }}>
                                <Typography sx={{
                                    fontSize: '0.875rem',
                                    color: '#666',
                                    fontFamily: 'Inter, sans-serif',
                                    lineHeight: 1.6,
                                }}>
                                    {designDescription}
                                </Typography>
                            </Box>

                            {/* Implementation Approach */}
                            <Typography sx={{
                                fontWeight: 600,
                                fontSize: '0.9rem',
                                color: '#333',
                                fontFamily: 'Space Grotesk, sans-serif',
                                mb: 1,
                            }}>
                                Implementation Approach
                            </Typography>

                            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                                {implementationApproach.map((item, index) => (
                                    <Box component="li" key={index} sx={{
                                        fontSize: '0.85rem',
                                        color: '#555',
                                        fontFamily: 'Inter, sans-serif',
                                        mb: 0.5,
                                        lineHeight: 1.5,
                                    }}>
                                        {item}
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    </Collapse>
                </Box>
            </Box>

            {/* ============================================ */}
            {/* SECTION 2: Preview / Canvas (Separate Card) */}
            {/* ============================================ */}
            {htmlPages.length > 0 && (
                <Box sx={{
                    border: '2px solid #9B59B6',
                    borderRadius: '16px',
                    backgroundColor: '#FFFFFF',
                    overflow: 'hidden',
                }}>
                    {/* Page Title */}
                    <Box sx={{
                        p: 1.5,
                        backgroundColor: '#F8F9FA',
                        borderBottom: '1px solid #E0E0E0',
                    }}>
                        <Typography sx={{
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            color: '#333',
                            fontFamily: 'Space Grotesk, sans-serif',
                        }}>
                            {htmlPages[currentPage]?.title || 'Preview'}
                        </Typography>
                    </Box>

                    {/* Preview iframe */}
                    <Box sx={{
                        width: '100%',
                        height: '400px',
                        backgroundColor: '#FFFFFF',
                        position: 'relative',
                    }}>
                        <iframe
                            ref={iframeRef}
                            title="Design Preview"
                            style={{
                                width: '100%',
                                height: '100%',
                                border: 'none',
                            }}
                            sandbox="allow-scripts allow-same-origin"
                        />
                    </Box>

                    {/* Page Navigation */}
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 1.5,
                        borderTop: '1px solid #E0E0E0',
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{
                                fontSize: '0.8rem',
                                color: '#666',
                            }}>
                                + Canvas ▼
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {/* Progress bar */}
                            <Box sx={{
                                width: 80,
                                height: 4,
                                backgroundColor: '#E0E0E0',
                                borderRadius: 2,
                                overflow: 'hidden',
                            }}>
                                <Box sx={{
                                    width: `${((currentPage + 1) / Math.max(htmlPages.length, 1)) * 100}%`,
                                    height: '100%',
                                    backgroundColor: '#2B776E',
                                    transition: 'width 0.3s ease',
                                }} />
                            </Box>
                            <Typography sx={{
                                fontSize: '0.85rem',
                                color: '#666',
                                fontFamily: 'Inter, sans-serif',
                            }}>
                                {currentPage + 1} / {htmlPages.length}
                            </Typography>
                            <IconButton
                                size="small"
                                onClick={handlePrevPage}
                                disabled={currentPage === 0}
                            >
                                <ChevronLeft />
                            </IconButton>
                            <IconButton
                                size="small"
                                onClick={handleNextPage}
                                disabled={currentPage === htmlPages.length - 1}
                                sx={{
                                    backgroundColor: '#2B776E',
                                    color: '#FFF',
                                    '&:hover': { backgroundColor: '#1E5B55' },
                                    '&:disabled': { backgroundColor: '#E0E0E0', color: '#999' },
                                }}
                            >
                                <ChevronRight />
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Time taken */}
                    {timeTaken && (
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 2,
                            py: 1,
                            borderTop: '1px solid #E0E0E0',
                        }}>
                            <AccessTime sx={{ fontSize: 16, color: '#666' }} />
                            <Typography sx={{
                                fontSize: '0.8rem',
                                color: '#666',
                                fontFamily: 'Inter, sans-serif',
                            }}>
                                Took {timeTaken}
                            </Typography>
                        </Box>
                    )}
                </Box>
            )}

            {/* ============================================ */}
            {/* SECTION 3: Summary Text (Separate Card) */}
            {/* ============================================ */}
            {summaryText && (
                <Box sx={{
                    border: '2px solid #9B59B6',
                    borderRadius: '16px',
                    p: 2,
                    backgroundColor: '#FFFFFF',
                }}>
                    <Typography sx={{
                        fontSize: '0.875rem',
                        color: '#333',
                        fontFamily: 'Inter, sans-serif',
                        lineHeight: 1.6,
                    }}>
                        {summaryText}
                    </Typography>
                </Box>
            )}

            {/* ============================================ */}
            {/* SECTION 4: Key Features Delivered (Separate Card) */}
            {/* ============================================ */}
            {featuresDelivered.length > 0 && (
                <Box sx={{
                    border: '2px solid #9B59B6',
                    borderRadius: '16px',
                    backgroundColor: '#FFFFFF',
                    overflow: 'hidden',
                }}>
                    <Box
                        onClick={() => setIsFeaturesExpanded(!isFeaturesExpanded)}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            p: 2,
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: '#FAFAFA' },
                        }}
                    >
                        <Typography sx={{
                            fontWeight: 600,
                            fontSize: '0.95rem',
                            color: '#333',
                            fontFamily: 'Space Grotesk, sans-serif',
                        }}>
                            Key Features Delivered:
                        </Typography>
                        <IconButton size="small">
                            {isFeaturesExpanded ? <ExpandLess /> : <ExpandMore />}
                        </IconButton>
                    </Box>

                    <Collapse in={isFeaturesExpanded}>
                        <Box sx={{ px: 2, pb: 2 }}>
                            {featuresDelivered.map((category, catIndex) => (
                                <Box key={catIndex} sx={{ mb: 2 }}>
                                    <Typography sx={{
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        color: '#333',
                                        fontFamily: 'Space Grotesk, sans-serif',
                                        mb: 0.5,
                                    }}>
                                        {category.category}
                                    </Typography>
                                    <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                                        {category.items.map((item, itemIndex) => (
                                            <Box component="li" key={itemIndex} sx={{
                                                fontSize: '0.85rem',
                                                color: '#555',
                                                fontFamily: 'Inter, sans-serif',
                                                mb: 0.3,
                                                lineHeight: 1.4,
                                            }}>
                                                {item}
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    </Collapse>
                </Box>
            )}

            {/* ============================================ */}
            {/* SECTION 5: Task Completed Status (Separate) */}
            {/* ============================================ */}
            {isComplete && (
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    p: 2,
                    backgroundColor: '#F8F9FA',
                    borderRadius: '12px',
                    border: '1px solid #E0E0E0',
                }}>
                    <Box sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '4px',
                        backgroundColor: '#E0E0E0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        <Build sx={{ fontSize: 14, color: '#666' }} />
                    </Box>
                    <Typography sx={{
                        fontSize: '0.9rem',
                        color: '#333',
                        fontFamily: 'Inter, sans-serif',
                    }}>
                        The current task has been completed
                    </Typography>
                </Box>
            )}

            {/* ============================================ */}
            {/* SECTION 6: Action Buttons */}
            {/* ============================================ */}
            <Box sx={{
                display: 'flex',
                gap: 1.5,
                flexWrap: 'wrap',
            }}>
                <Button
                    variant="outlined"
                    startIcon={<Lightbulb />}
                    onClick={onImproveMetrics}
                    sx={{
                        borderColor: '#FFB347',
                        color: '#E67E22',
                        textTransform: 'none',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.85rem',
                        borderRadius: '20px',
                        '&:hover': {
                            borderColor: '#E67E22',
                            backgroundColor: '#FFF8E7',
                        },
                    }}
                >
                    Improve metrics
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<Download />}
                    onClick={onDownloadReport}
                    sx={{
                        borderColor: '#3498DB',
                        color: '#3498DB',
                        textTransform: 'none',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.85rem',
                        borderRadius: '20px',
                        '&:hover': {
                            borderColor: '#2980B9',
                            backgroundColor: '#E8F4FD',
                        },
                    }}
                >
                    Download report
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<Rocket />}
                    onClick={onGenerateMoreIdeas}
                    sx={{
                        borderColor: '#E74C3C',
                        color: '#E74C3C',
                        textTransform: 'none',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '0.85rem',
                        borderRadius: '20px',
                        '&:hover': {
                            borderColor: '#C0392B',
                            backgroundColor: '#FDEDEC',
                        },
                    }}
                >
                    Generate more ideas
                </Button>
            </Box>
        </Box>
    );
};

export default DesignResultCard;
