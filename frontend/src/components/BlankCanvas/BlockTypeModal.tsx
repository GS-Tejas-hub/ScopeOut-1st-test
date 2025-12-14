import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Box,
    Typography,
    IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

interface BlockTypeModalProps {
    open: boolean;
    onClose: () => void;
    onSelectBlockType: (blockType: string, title?: string) => void;
}

interface BlockTypeOption {
    id: string;
    title: string;
    description: string;
    color: string;
}

const blockTypeOptions: BlockTypeOption[] = [
    {
        id: 'canvas',
        title: 'Canvas',
        description: 'Visual workspace for your ideas',
        color: '#2B776E'
    },
    {
        id: 'ask',
        title: 'Ask',
        description: 'Chat with your data & tools',
        color: '#2B776E'
    },
    {
        id: 'agentic',
        title: 'Agentic',
        description: 'Let AI handle tasks & workflows',
        color: '#2B776E'
    }
];

const BlockTypeModal: React.FC<BlockTypeModalProps> = ({ open, onClose, onSelectBlockType }) => {
    const [selectedType, setSelectedType] = useState<string>('canvas'); // Default to canvas as shown in image

    const handleTypeSelect = (typeId: string) => {
        setSelectedType(typeId);
        onSelectBlockType(typeId, 'Untitled');
        handleClose();
    };

    const handleClose = () => {
        setSelectedType('canvas');
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    maxWidth: '600px',
                }
            }}
        >
            <IconButton
                onClick={handleClose}
                size="small"
                sx={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    backgroundColor: '#f5f5f5',
                    '&:hover': { backgroundColor: '#e0e0e0' },
                    zIndex: 1000
                }}
            >
                <CloseIcon />
            </IconButton>
            <DialogTitle sx={{
                pb: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
            }}>
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.5rem' }}>
                        New block
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                        You can choose or switch the block anytime
                    </Typography>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ pt: 3, pb: 2 }}>
                {/* Block Type Options - Horizontal Layout */}
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
                    {blockTypeOptions.map((option) => (
                        <Box
                            key={option.id}
                            onClick={() => handleTypeSelect(option.id)}
                            sx={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                p: 2,
                                borderRadius: '12px',
                                border: selectedType === option.id ? '2px solid' : '1px solid #e0e0e0',
                                borderColor: selectedType === option.id ? option.color : '#e0e0e0',
                                backgroundColor: selectedType === option.id ? option.color : '#fff',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                minHeight: '120px',
                                justifyContent: 'center',
                                '&:hover': {
                                    borderColor: option.color,
                                    backgroundColor: selectedType === option.id ? '#1a5a52' : '#f8f9fa',
                                },
                                textAlign: 'left'
                            }}
                        >
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 600,
                                    mb: 1,
                                    textAlign: 'left',
                                    width: "100%",
                                    color: selectedType === option.id ? '#fff' : '#000'
                                }}
                            >
                                {option.title}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    textAlign: 'left',
                                    color: selectedType === option.id ? '#fff' : '#666',
                                    lineHeight: 1.4
                                }}
                            >
                                {option.description}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default BlockTypeModal;
