import React, { useState } from 'react';
import {
    Box,
    IconButton,
    Tooltip,
    Divider,
    Menu,
    MenuItem,
    ClickAwayListener,
    ButtonBase,
    Typography
} from '@mui/material';
import {
    KeyboardArrowDown,
    TextFields,
    MoreVert,
    CallMade,
    VerticalAlignTop
} from '@mui/icons-material';

// Color palette matching the design
const ARROW_COLORS = [
    '#2B776E', // Teal (default)
    '#000000', // Black
    '#666666', // Gray
    '#FF6B00', // Orange
    '#FFD700', // Yellow
    '#32CD32', // Green
    '#20B2AA', // Teal
    '#006400', // Dark Green
    '#8B008B', // Purple
    '#FF1493', // Pink
    '#FFFFFF', // White
];

interface ArrowToolbarProps {
    isVisible: boolean;
    position: { x: number; y: number };
    currentColor: string;
    currentLineStyle: 'solid' | 'dashed' | 'none';
    onColorChange: (color: string) => void;
    onLineStyleChange: (style: 'solid' | 'dashed' | 'none') => void;
    onTextToolClick: () => void;
    onMoreOptionsClick: () => void;
}

export const ArrowToolbar: React.FC<ArrowToolbarProps> = ({
    isVisible,
    position,
    currentColor,
    currentLineStyle,
    onColorChange,
    onLineStyleChange,
    onTextToolClick,
    onMoreOptionsClick
}) => {
    const [anchorElColor, setAnchorElColor] = useState<null | HTMLElement>(null);

    if (!isVisible) return null;

    return (
        <ClickAwayListener onClickAway={() => {
            setAnchorElColor(null);
        }}>
            <Box
                data-toolbar="true"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }}
                onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }}
                sx={{
                    position: 'absolute',
                    left: position.x,
                    top: position.y,
                    transform: 'translate(-50%, -140%)',
                    zIndex: 10000,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #E0E0E0',
                    padding: '6px 8px',
                    minWidth: 'fit-content',
                    pointerEvents: 'auto',
                    isolation: 'isolate'
                }}
            >
                {/* Color Picker */}
                <Tooltip title="Arrow color">
                    <ButtonBase
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setAnchorElColor(e.currentTarget);
                        }}
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            borderRadius: '4px',
                            p: 0.5,
                            minWidth: 'auto',
                            '&:hover': {
                                backgroundColor: '#F5F5F5',
                            }
                        }}
                    >
                        <Box
                            sx={{
                                width: 16,
                                height: 16,
                                backgroundColor: currentColor,
                                borderRadius: '2px',
                                border: '1px solid #E0E0E0',
                            }}
                        />
                        <KeyboardArrowDown
                            fontSize="small"
                            sx={{
                                color: '#666666',
                                fontSize: 14,
                                ml: 0.25,
                            }}
                        />
                    </ButtonBase>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ borderColor: '#E0E0E0', height: '20px', alignSelf: 'center' }} />

                {/* Line Style Selector - Two buttons side by side */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: '4px',
                        border: '1px solid #E0E0E0',
                        backgroundColor: '#F8F9FA',
                        overflow: 'hidden'
                    }}
                >
                    {/* Solid Line Button */}
                    <Tooltip title="Solid line">
                        <ButtonBase
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onLineStyleChange('solid');
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 28,
                                height: 28,
                                backgroundColor: currentLineStyle === 'solid' ? '#E8F5E8' : 'transparent',
                                border: currentLineStyle === 'solid' ? '1px solid #2B776E' : '1px solid transparent',
                                borderRadius: 0,
                                '&:hover': {
                                    backgroundColor: currentLineStyle === 'solid' ? '#E8F5E8' : '#F0F0F0',
                                }
                            }}
                        >
                            <Box
                                sx={{
                                    width: 12,
                                    height: 2,
                                    backgroundColor: '#000',
                                }}
                            />
                        </ButtonBase>
                    </Tooltip>

                    {/* Dashed Line Button */}
                    <Tooltip title="Dashed line">
                        <ButtonBase
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onLineStyleChange('dashed');
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 28,
                                height: 28,
                                backgroundColor: currentLineStyle === 'dashed' ? '#E8F5E8' : 'transparent',
                                border: currentLineStyle === 'dashed' ? '1px solid #2B776E' : '1px solid transparent',
                                borderRadius: 0,
                                '&:hover': {
                                    backgroundColor: currentLineStyle === 'dashed' ? '#E8F5E8' : '#F0F0F0',
                                }
                            }}
                        >
                            <Box
                                sx={{
                                    width: 12,
                                    height: 2,
                                    backgroundColor: '#000',
                                    backgroundImage: 'repeating-linear-gradient(to right, #000 0px, #000 3px, transparent 3px, transparent 6px)',
                                }}
                            />
                        </ButtonBase>
                    </Tooltip>
                </Box>

                {/* Text Tool */}
                <Tooltip title="Add text">
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onTextToolClick();
                        }}
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '4px',
                            backgroundColor: 'transparent',
                            color: '#000000',
                            padding: '4px',
                            minWidth: 'auto',
                            '&:hover': {
                                backgroundColor: '#F5F5F5',
                            }
                        }}
                    >
                        <TextFields sx={{ fontSize: 16, fontWeight: 'bold' }} />
                    </IconButton>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ borderColor: '#E0E0E0', height: '20px', alignSelf: 'center' }} />

                {/* Line/Arrow Tools Group */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                    {/* Vertical Line Tool */}
                    <Tooltip title="Vertical line">
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '4px',
                                backgroundColor: 'transparent',
                                color: '#000000',
                                padding: '4px',
                                minWidth: 'auto',
                                '&:hover': {
                                    backgroundColor: '#F5F5F5',
                                }
                            }}
                        >
                            <Box
                                sx={{
                                    width: 2,
                                    height: 12,
                                    backgroundColor: '#000',
                                }}
                            />
                        </IconButton>
                    </Tooltip>

                    {/* Diagonal Line Tool */}
                    <Tooltip title="Diagonal line">
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '4px',
                                backgroundColor: 'transparent',
                                color: '#000000',
                                padding: '4px',
                                minWidth: 'auto',
                                '&:hover': {
                                    backgroundColor: '#F5F5F5',
                                }
                            }}
                        >
                            <Box
                                sx={{
                                    width: 12,
                                    height: 2,
                                    backgroundColor: '#000',
                                    transform: 'rotate(45deg)',
                                }}
                            />
                        </IconButton>
                    </Tooltip>

                    {/* Up Arrow Tool */}
                    <Tooltip title="Up arrow">
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '4px',
                                backgroundColor: 'transparent',
                                color: '#000000',
                                padding: '4px',
                                minWidth: 'auto',
                                '&:hover': {
                                    backgroundColor: '#F5F5F5',
                                }
                            }}
                        >
                            <VerticalAlignTop sx={{ fontSize: 16 }} />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* More Options */}
                <Tooltip title="More options">
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onMoreOptionsClick();
                        }}
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '4px',
                            backgroundColor: 'transparent',
                            color: '#000000',
                            padding: '4px',
                            minWidth: 'auto',
                            '&:hover': {
                                backgroundColor: '#F5F5F5',
                            }
                        }}
                    >
                        <MoreVert sx={{ fontSize: 16 }} />
                    </IconButton>
                </Tooltip>

                {/* Color Palette Menu */}
                <Menu
                    anchorEl={anchorElColor}
                    open={Boolean(anchorElColor)}
                    onClose={() => setAnchorElColor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    slotProps={{
                        paper: {
                            sx: {
                                borderRadius: '8px',
                                minWidth: 200,
                                boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
                                border: '1px solid rgba(0,0,0,0.08)',
                            }
                        }
                    }}
                >
                    <Box sx={{ p: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                            Arrow Color
                        </Typography>
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1 }}>
                            {ARROW_COLORS.map((color) => (
                                <Box
                                    key={color}
                                    onClick={() => {
                                        onColorChange(color);
                                        setAnchorElColor(null);
                                    }}
                                    sx={{
                                        width: 24,
                                        height: 24,
                                        backgroundColor: color,
                                        borderRadius: '4px',
                                        border: color === '#FFFFFF' ? '1px solid #E0E0E0' : '1px solid transparent',
                                        cursor: 'pointer',
                                        '&:hover': {
                                            transform: 'scale(1.1)',
                                            zIndex: 1
                                        }
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>
                </Menu>

            </Box>
        </ClickAwayListener>
    );
};
