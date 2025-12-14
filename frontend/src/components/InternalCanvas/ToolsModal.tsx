import React, { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    IconButton,
    TextField,
    InputAdornment,
    List,
    ListItem,
    ListItemText,
    Chip,
    ClickAwayListener,
} from '@mui/material';
import { Close, Search, Lock } from '@mui/icons-material';

interface Tool {
    id: string;
    title: string;
    description: string;
    isComingSoon?: boolean;
}

interface ToolsModalProps {
    open: boolean;
    onClose: () => void;
    onToolSelect?: (toolId: string) => void;
}

const ToolsModal: React.FC<ToolsModalProps> = ({ open, onClose, onToolSelect }) => {
    const [searchQuery, setSearchQuery] = useState('');

    // Reset search query when modal closes
    React.useEffect(() => {
        if (!open) {
            setSearchQuery('');
        }
    }, [open]);

    const tools: Tool[] = [
        {
            id: 'diagram',
            title: 'Diagram',
            description: 'Visualise process and systems with diagram',
        },
        {
            id: 'doc',
            title: 'Doc',
            description: 'Create a document in the canvas',
        },
        {
            id: 'table',
            title: 'Table',
            description: 'Structure your data using table',
        },
        {
            id: 'data-visualization',
            title: 'Data Visualization',
            description: 'Scrape through web data and generates quick insights.',
        },
        {
            id: 'presentation',
            title: 'Presentation',
            description: 'Showcase your work using slides',
            isComingSoon: true,
        },
        {
            id: 'audio',
            title: 'Audio',
            description: 'Combines observation and interviews in user environments.',
            isComingSoon: true,
        },
        {
            id: 'video',
            title: 'Video',
            description: 'Combines observation and interviews in user environments.',
            isComingSoon: true,
        },
        {
            id: '3d-model',
            title: '3D Model',
            description: 'Combines observation and interviews in user environments.',
            isComingSoon: true,
        },
    ];

    const filteredTools = tools.filter(tool =>
        tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleToolClick = (tool: Tool) => {
        if (!tool.isComingSoon && onToolSelect) {
            onToolSelect(tool.id);
            onClose();
        }
    };

    if (!open) return null;

    return (
        <ClickAwayListener onClickAway={onClose}>
            <Paper
                elevation={8}
                sx={{
                    position: 'absolute',
                    top: 73,
                    left: 95,
                    width: 350,
                    maxHeight: 700,
                    borderRadius: '8px',
                    backgroundColor: 'white',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    zIndex: 1000,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px',
                    }}
                >
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                            color: '#000000',
                            fontSize: '14px',
                        }}
                    >
                        Tools
                    </Typography>
                    <IconButton
                        onClick={onClose}
                        size="small"
                        sx={{
                            width: '20px',
                            height: '20px',
                            backgroundColor: '#D9D9D9',
                            color: '#666',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                            },
                        }}
                    >
                        <Close sx={{ fontSize: '12px' }} />
                    </IconButton>
                </Box>

                {/* Search Bar */}
                <Box sx={{ padding: '12px', pt: 0 }}>
                    <TextField
                        fullWidth
                        placeholder="Search for blocks"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        size="small"
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search sx={{ color: '#A9A9A9', fontSize: '14px', }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                backgroundColor: '#F1F2F4',
                                borderRadius: '6px',
                                '& fieldset': {
                                    borderColor: '#e0e0e0',
                                },
                                '&:hover fieldset': {
                                    borderColor: '#d0d0d0',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#1976d2',
                                },
                            },
                            '& .MuiInputBase-input': {
                                border: 'none',
                                padding: '12px',
                                fontSize: '14px',
                                color: '#A9A9A9',
                                '&::placeholder': {
                                    color: '#999',
                                    opacity: 1,
                                },
                            },
                        }}
                    />
                </Box>

                {/* Tools List */}
                <Box sx={{ flex: 1, overflow: 'auto', padding: '12px', pt: 0 }}>
                    <List sx={{ padding: 0 }}>
                        {filteredTools.map((tool) => (
                            <ListItem
                                key={tool.id}
                                onClick={() => handleToolClick(tool)}
                                sx={{
                                    padding: '12px',
                                    cursor: tool.isComingSoon ? 'default' : 'pointer',
                                    borderRadius: '8px',
                                    '&:hover': {
                                        backgroundColor: tool.isComingSoon ? 'transparent' : 'rgba(0, 0, 0, 0.04)',
                                    }
                                }}
                            >
                                <ListItemText
                                    primary={
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Typography
                                                variant="subtitle1"
                                                sx={{
                                                    fontWeight: 500,
                                                    color: '#191919',
                                                    fontSize: '14px',
                                                }}
                                            >
                                                {tool.title}
                                            </Typography>
                                            {tool.isComingSoon && (
                                                <Chip
                                                    label="Coming Soon"
                                                    size="small"
                                                    icon={<Lock sx={{ fontSize: '12px' }} />}
                                                    sx={{
                                                        backgroundColor: '#F7C769',
                                                        color: '#575757',
                                                        fontSize: '12px',
                                                        fontWeight: 500,
                                                        height: '24px',
                                                        '& .MuiChip-icon': {
                                                            fontSize: '12px',
                                                        },
                                                    }}
                                                />
                                            )}
                                        </Box>
                                    }
                                    secondary={
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                fontWeight: 400,
                                                color: '#575757',
                                                fontSize: '10px',
                                                marginTop: '3px',
                                                width: '60%',
                                            }}
                                        >
                                            {tool.description}
                                        </Typography>
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </Paper>
        </ClickAwayListener>
    );
};

export default ToolsModal;
