import React from 'react';
import { Box, Paper, Typography, ClickAwayListener } from '@mui/material';
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import ChangeHistoryIcon from '@mui/icons-material/ChangeHistory';
import TimelineIcon from '@mui/icons-material/Timeline';
import Crop32Icon from '@mui/icons-material/Crop32';
import CallMadeIcon from '@mui/icons-material/CallMade';
import StarBorderIcon from '@mui/icons-material/StarBorder';

interface ShapeToolDropdownProps {
    open: boolean;
    onClose: () => void;
    onShapeSelect: (shapeType: string) => void;
    selectedShape?: string;
}

interface ShapeOption {
    id: string;
    label: string;
    icon: React.ReactElement;
    shortcut: string;
}

const ShapeToolDropdown: React.FC<ShapeToolDropdownProps> = ({
    open,
    onClose,
    onShapeSelect,
    selectedShape = 'rectangle'
}) => {
    const shapeOptions: ShapeOption[] = [
        {
            id: 'rectangle',
            label: 'Rectangle',
            icon: <Crop32Icon sx={{ fontSize: 20 }} />,
            shortcut: 'R'
        },
        {
            id: 'arrow',
            label: 'Arrow',
            icon: <CallMadeIcon sx={{ fontSize: 20 }} />,
            shortcut: '⇧ L'
        },
        {
            id: 'line',
            label: 'Line',
            icon: <HorizontalRuleIcon sx={{ fontSize: 20 }} />,
            shortcut: 'L'
        },
        {
            id: 'ellipse',
            label: 'Ellipse',
            icon: <RadioButtonUncheckedIcon sx={{ fontSize: 20 }} />,
            shortcut: 'O'
        },
        {
            id: 'triangle',
            label: 'Triangle',
            icon: <ChangeHistoryIcon sx={{ fontSize: 20 }} />,
            shortcut: 'T'
        },
        {
            id: 'star',
            label: 'Star',
            icon: <StarBorderIcon sx={{ fontSize: 20 }} />,
            shortcut: 'S'
        },
        {
            id: 'custom',
            label: 'Custom',
            icon: <TimelineIcon sx={{ fontSize: 20 }} />,
            shortcut: '⇧ C'
        }
    ];

    const handleShapeClick = (shapeId: string) => {
        onShapeSelect(shapeId);
        onClose();
    };

    if (!open) return null;

    return (
        <ClickAwayListener onClickAway={onClose}>
            <Paper
                elevation={8}
                sx={{
                    position: 'absolute',
                    top: 250,
                    left: 95,
                    width: 259,
                    borderRadius: '6px',
                    backgroundColor: 'white',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    zIndex: 1000,
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                    overflow: 'auto',
                }}
            >
                {shapeOptions.map((option, index) => (
                    <Box
                        key={option.id}
                        onClick={() => handleShapeClick(option.id)}
                        sx={{
                            width: 227,
                            height: 36,
                            borderRadius: '4px',
                            padding: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            cursor: 'pointer',
                            gap: '8px',
                            '&:hover': {
                                backgroundColor: selectedShape === option.id ? '#F7F8F9' : '#F7F8F9',
                            },
                        }}
                    >
                        {/* Icon */}
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 20,
                                height: 20,
                                color: '#666'
                            }}
                        >
                            {option.icon}
                        </Box>

                        {/* Label */}
                        <Typography
                            sx={{
                                flex: 1,
                                fontFamily: 'Space Grotesk',
                                fontWeight: 500,
                                fontSize: '16px',
                                lineHeight: '100%',
                                letterSpacing: '0%',
                                color: '#191919',
                                textAlign: 'left'
                            }}
                        >
                            {option.label}
                        </Typography>

                        {/* Keyboard Shortcut */}
                        <Typography
                            sx={{
                                fontSize: '16px',
                                color: '#191919',
                                fontFamily: 'Space Grotesk',
                            }}
                        >
                            {option.shortcut}
                        </Typography>
                    </Box>
                ))}
            </Paper>
        </ClickAwayListener>
    );
};

export default ShapeToolDropdown;
