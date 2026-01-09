import React from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    LinearProgress,
    Chip
} from "@mui/material";
import {
    CheckCircle,
    AutoAwesome,
    Code,
    Schedule
} from '@mui/icons-material';

export interface PageBuildStatus {
    id: string;
    name: string;
    fileName: string;
    status: 'pending' | 'generating' | 'completed' | 'error';
    progress?: number;
    currentAction?: string;
}

export interface PageBuildingProgressProps {
    appName: string;
    pages: PageBuildStatus[];
    currentPageIndex: number;
    overallProgress: number;
    estimatedTimeRemaining?: string;
}

const PageBuildingProgress: React.FC<PageBuildingProgressProps> = ({
    appName,
    pages,
    currentPageIndex,
    overallProgress,
    estimatedTimeRemaining
}) => {
    const completedPages = pages.filter(p => p.status === 'completed').length;

    const getStatusIcon = (status: PageBuildStatus['status']) => {
        switch (status) {
            case 'completed':
                return <CheckCircle sx={{ color: '#27ae60', fontSize: 18 }} />;
            case 'generating':
                return (
                    <Box sx={{
                        animation: 'pulse 1.5s ease-in-out infinite',
                        '@keyframes pulse': {
                            '0%, 100%': { opacity: 1 },
                            '50%': { opacity: 0.5 }
                        }
                    }}>
                        <Code sx={{ color: '#9B59B6', fontSize: 18 }} />
                    </Box>
                );
            case 'error':
                return <Box sx={{ color: '#e74c3c', fontSize: 18 }}>❌</Box>;
            default:
                return <Schedule sx={{ color: '#bbb', fontSize: 18 }} />;
        }
    };

    const getStatusColor = (status: PageBuildStatus['status']) => {
        switch (status) {
            case 'completed': return '#27ae60';
            case 'generating': return '#9B59B6';
            case 'error': return '#e74c3c';
            default: return '#e0e0e0';
        }
    };

    return (
        <Card sx={{
            border: '2px solid #9B59B6',
            borderRadius: '12px',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 4px 20px rgba(155, 89, 182, 0.15)',
            width: '100%',
            maxWidth: '500px'
        }}>
            <CardContent sx={{ p: 2.5 }}>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Box sx={{
                        backgroundColor: '#9B59B6',
                        borderRadius: '50%',
                        width: 40,
                        height: 40,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <AutoAwesome sx={{ color: 'white', fontSize: 22 }} />
                    </Box>
                    <Box>
                        <Typography sx={{
                            fontSize: '1rem',
                            fontWeight: 700,
                            color: '#333'
                        }}>
                            Building {appName}
                        </Typography>
                        <Typography sx={{
                            fontSize: '0.8rem',
                            color: '#888'
                        }}>
                            {completedPages} of {pages.length} pages completed
                        </Typography>
                    </Box>
                </Box>

                {/* Overall Progress */}
                <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography sx={{ fontSize: '0.75rem', color: '#666' }}>
                            Overall Progress
                        </Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: '#9B59B6', fontWeight: 600 }}>
                            {Math.round(overallProgress)}%
                        </Typography>
                    </Box>
                    <LinearProgress
                        variant="determinate"
                        value={overallProgress}
                        sx={{
                            height: 8,
                            borderRadius: '4px',
                            backgroundColor: '#e0e0e0',
                            '& .MuiLinearProgress-bar': {
                                backgroundColor: '#9B59B6',
                                borderRadius: '4px'
                            }
                        }}
                    />
                    {estimatedTimeRemaining && (
                        <Typography sx={{ fontSize: '0.7rem', color: '#999', mt: 0.5 }}>
                            ⏱️ Estimated: {estimatedTimeRemaining} remaining
                        </Typography>
                    )}
                </Box>

                {/* Pages List */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {pages.map((page) => (
                        <Box
                            key={page.id}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                                p: 1.5,
                                borderRadius: '8px',
                                backgroundColor: page.status === 'generating'
                                    ? 'rgba(155, 89, 182, 0.08)'
                                    : page.status === 'completed'
                                        ? 'rgba(39, 174, 96, 0.08)'
                                        : '#fafafa',
                                border: page.status === 'generating'
                                    ? '1px solid rgba(155, 89, 182, 0.3)'
                                    : '1px solid #e0e0e0',
                                transition: 'all 0.3s ease'
                            }}
                        >
                            {/* Status Icon */}
                            <Box sx={{ flexShrink: 0 }}>
                                {getStatusIcon(page.status)}
                            </Box>

                            {/* Page Info */}
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography sx={{
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    color: '#333',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {page.name}
                                </Typography>
                                {page.status === 'generating' && page.currentAction && (
                                    <Typography sx={{
                                        fontSize: '0.75rem',
                                        color: '#9B59B6',
                                        fontStyle: 'italic'
                                    }}>
                                        {page.currentAction}
                                    </Typography>
                                )}
                                {page.status === 'completed' && (
                                    <Typography sx={{
                                        fontSize: '0.75rem',
                                        color: '#27ae60'
                                    }}>
                                        ✅ {page.fileName}
                                    </Typography>
                                )}
                            </Box>

                            {/* Status Badge */}
                            <Chip
                                label={
                                    page.status === 'generating'
                                        ? 'Building...'
                                        : page.status === 'completed'
                                            ? 'Done'
                                            : 'Pending'
                                }
                                size="small"
                                sx={{
                                    backgroundColor: getStatusColor(page.status),
                                    color: page.status === 'pending' ? '#666' : 'white',
                                    fontSize: '0.7rem',
                                    height: '22px',
                                    fontWeight: 600
                                }}
                            />
                        </Box>
                    ))}
                </Box>

                {/* Current Page Progress */}
                {pages[currentPageIndex]?.status === 'generating' && (
                    <Box sx={{ mt: 2 }}>
                        <LinearProgress
                            variant="indeterminate"
                            sx={{
                                height: 3,
                                borderRadius: '2px',
                                '& .MuiLinearProgress-bar': {
                                    backgroundColor: '#9B59B6'
                                }
                            }}
                        />
                    </Box>
                )}

                {/* Completion Message */}
                {completedPages === pages.length && pages.length > 0 && (
                    <Box sx={{
                        mt: 2,
                        p: 1.5,
                        backgroundColor: '#e8f5e9',
                        borderRadius: '8px',
                        textAlign: 'center'
                    }}>
                        <Typography sx={{
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            color: '#27ae60'
                        }}>
                            🎉 All pages generated successfully!
                        </Typography>
                    </Box>
                )}
            </CardContent>
        </Card>
    );
};

export default PageBuildingProgress;
