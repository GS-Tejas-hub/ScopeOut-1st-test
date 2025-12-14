import { Box, Typography, IconButton, Skeleton } from '@mui/material';
import { Refresh, OpenInNew, Code, Fullscreen } from '@mui/icons-material';
import { useState, useRef, useEffect } from 'react';

interface HtmlPreviewProps {
    htmlContent: string;
    isLoading?: boolean;
    progress?: number;
    onRegenerate?: () => void;
}

const HtmlPreview: React.FC<HtmlPreviewProps> = ({
    htmlContent,
    isLoading = false,
    progress = 0,
    onRegenerate,
}) => {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showCode, setShowCode] = useState(false);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    // Update iframe content when htmlContent changes
    useEffect(() => {
        if (iframeRef.current && htmlContent) {
            const iframe = iframeRef.current;
            const doc = iframe.contentDocument || iframe.contentWindow?.document;
            if (doc) {
                doc.open();
                doc.write(htmlContent);
                doc.close();
            }
        }
    }, [htmlContent]);

    const handleOpenInNewTab = () => {
        const newWindow = window.open('', '_blank');
        if (newWindow) {
            newWindow.document.write(htmlContent);
            newWindow.document.close();
        }
    };

    if (isLoading) {
        return (
            <Box sx={{
                width: '100%',
                maxWidth: '600px',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '2px solid #9B59B6',
                backgroundColor: '#FFFFFF',
            }}>
                {/* Header */}
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 1.5,
                    backgroundColor: '#F8F9FA',
                    borderBottom: '1px solid #E0E0E0',
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: '#F5A623',
                            animation: 'pulse 1.5s infinite',
                        }} />
                        <Typography sx={{
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            fontFamily: 'Space Grotesk, sans-serif',
                        }}>
                            Generating Design...
                        </Typography>
                    </Box>
                    <Typography sx={{
                        fontSize: '0.8rem',
                        color: '#666',
                        fontFamily: 'Inter, sans-serif',
                    }}>
                        {progress}%
                    </Typography>
                </Box>

                {/* Loading skeleton */}
                <Box sx={{ p: 2 }}>
                    <Skeleton variant="rectangular" height={200} sx={{ borderRadius: '8px', mb: 1 }} />
                    <Skeleton variant="text" sx={{ fontSize: '1rem' }} />
                    <Skeleton variant="text" sx={{ fontSize: '1rem', width: '80%' }} />
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{
            width: '100%',
            maxWidth: isFullscreen ? '100%' : '600px',
            height: isFullscreen ? '80vh' : 'auto',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '2px solid #2B776E',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 4px 20px rgba(43, 119, 110, 0.15)',
            transition: 'all 0.3s ease',
        }}>
            {/* Header */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1.5,
                backgroundColor: '#F8F9FA',
                borderBottom: '1px solid #E0E0E0',
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: '#2B776E',
                    }} />
                    <Typography sx={{
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        fontFamily: 'Space Grotesk, sans-serif',
                    }}>
                        Generated Design
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton
                        size="small"
                        onClick={() => setShowCode(!showCode)}
                        title={showCode ? "Show Preview" : "Show Code"}
                        sx={{ color: '#666', '&:hover': { color: '#2B776E' } }}
                    >
                        <Code fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                        sx={{ color: '#666', '&:hover': { color: '#2B776E' } }}
                    >
                        <Fullscreen fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={handleOpenInNewTab}
                        title="Open in New Tab"
                        sx={{ color: '#666', '&:hover': { color: '#2B776E' } }}
                    >
                        <OpenInNew fontSize="small" />
                    </IconButton>
                    {onRegenerate && (
                        <IconButton
                            size="small"
                            onClick={onRegenerate}
                            title="Regenerate Design"
                            sx={{ color: '#666', '&:hover': { color: '#2B776E' } }}
                        >
                            <Refresh fontSize="small" />
                        </IconButton>
                    )}
                </Box>
            </Box>

            {/* Content */}
            {showCode ? (
                <Box sx={{
                    p: 2,
                    backgroundColor: '#1E1E1E',
                    maxHeight: isFullscreen ? 'calc(80vh - 60px)' : '400px',
                    overflow: 'auto',
                }}>
                    <pre style={{
                        margin: 0,
                        fontFamily: 'Monaco, Consolas, monospace',
                        fontSize: '0.75rem',
                        color: '#D4D4D4',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                    }}>
                        {htmlContent}
                    </pre>
                </Box>
            ) : (
                <Box sx={{
                    width: '100%',
                    height: isFullscreen ? 'calc(80vh - 60px)' : '400px',
                    overflow: 'hidden',
                }}>
                    <iframe
                        ref={iframeRef}
                        title="Generated Design Preview"
                        style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            backgroundColor: '#FFFFFF',
                        }}
                        sandbox="allow-scripts allow-same-origin"
                    />
                </Box>
            )}
        </Box>
    );
};

export default HtmlPreview;
