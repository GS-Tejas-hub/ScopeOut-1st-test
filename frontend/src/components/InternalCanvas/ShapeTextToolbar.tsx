import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    Box,
    Paper,
    IconButton,
    Typography,
    Divider,
    Menu,
    MenuItem,
    ClickAwayListener,
    Tooltip,
    ButtonBase,
    InputBase,
    TextField
} from '@mui/material';
import {
    FormatBold,
    FormatItalic,
    Link,
    StrikethroughS,
    FormatUnderlined,
    FormatListBulleted,
    FormatListNumbered,
    MoreVert,
    KeyboardArrowDown,
    Check,
    FormatAlignLeft,
    FormatAlignCenter,
    FormatAlignRight,
    LinkOff
} from '@mui/icons-material';
import { getKeyboardModifier } from '../../utils/functions';

// Font size options
const FONT_SIZES = {
    Small: '14px',
    Medium: '16px',
    Large: '18px',
};

// Font family options
const FONT_FAMILIES = {
    'Sans-serif': 'system-ui, -apple-system, sans-serif',
    'Serif': 'Georgia, serif',
};

// Text color palette - matching the exact design from image
const TEXT_COLORS = [
    // Top row (10 colors) - exact colors from the image
    '#000000', // black - selected with white checkmark
    '#666666', // dark grey
    '#FF6B00', // orange
    '#FFD700', // yellow
    '#32CD32', // light green
    '#20B2AA', // teal
    '#006400', // green
    '#8B008B', // purple
    '#FF1493', // pink/magenta
    '#FFFFFF', // white

    // Bottom row (10 colors) - lighter versions
    '#D3D3D3', // light grey
    '#F5F5F5', // off-white/cream
    '#FFB366', // light orange
    '#FFFF99', // light yellow
    '#90EE90', // pale green
    '#87CEEB', // light blue
    '#DDA0DD', // pale purple
    '#FFB6C1', // light pink
];

interface ShapeTextToolbarProps {
    onFormattingChange: (format: string, value: any) => void;
    currentFormatting: {
        color: string;
        fontFamily: string;
        fontSize: string;
        bold: boolean;
        italic: boolean;
        underline: boolean;
        strikethrough: boolean;
        link: string;
        listType: string;
        textAlign: string;
    };
    isVisible: boolean;
    position: { x: number; y: number };
}

const FormattingButton = ({
    icon,
    isActive,
    onClick,
    tooltip,
    shortcut
}: {
    icon: React.ReactElement;
    isActive: boolean;
    onClick: () => void;
    tooltip: string;
    shortcut?: string;
}) => (
    <Tooltip title={shortcut ? `${tooltip} (${shortcut})` : tooltip}>
        <IconButton
            size="small"
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onClick();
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
            {icon}
        </IconButton>
    </Tooltip>
);

export const ShapeTextToolbar: React.FC<ShapeTextToolbarProps> = ({
    onFormattingChange,
    currentFormatting,
    isVisible,
    position
}) => {
    const [showColorPalette, setShowColorPalette] = useState(false);
    const [anchorElFont, setAnchorElFont] = useState<null | HTMLElement>(null);
    const [anchorElSize, setAnchorElSize] = useState<null | HTMLElement>(null);
    const [anchorElList, setAnchorElList] = useState<null | HTMLElement>(null);
    const [anchorElAlign, setAnchorElAlign] = useState<null | HTMLElement>(null);
    const [anchorElMore, setAnchorElMore] = useState<null | HTMLElement>(null);
    const [showLinkInput, setShowLinkInput] = useState(false);
    const [linkValue, setLinkValue] = useState('');
    const [savedSelection, setSavedSelection] = useState<Range | null>(null);
    const [hasLinkSelected, setHasLinkSelected] = useState(false);

    const linkInputRef = useRef<HTMLInputElement>(null);

    // Initialize customFontSize from currentFormatting
    const [customFontSize, setCustomFontSize] = useState(() => {
        const currentSize = currentFormatting.fontSize?.replace('px', '') || '16';
        return currentSize;
    });

    const keyboardModifier = getKeyboardModifier();

    // Update customFontSize when currentFormatting.fontSize changes
    useEffect(() => {
        const size = currentFormatting.fontSize?.replace('px', '') || '16';
        setCustomFontSize(size);
    }, [currentFormatting.fontSize]);

    // Check if current selection is a link
    const isLinkSelected = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const linkElement = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
                ? (range.commonAncestorContainer as Element).closest('a')
                : (range.commonAncestorContainer.parentElement?.closest('a'));
            return !!linkElement;
        }
        return false;
    };

    // Listen for selection changes to update link state
    useEffect(() => {
        const handleSelectionChange = () => {
            setHasLinkSelected(isLinkSelected());
        };

        document.addEventListener('selectionchange', handleSelectionChange);
        return () => document.removeEventListener('selectionchange', handleSelectionChange);
    }, []);

    const handleFormattingChange = (format: string, value: any) => {
        onFormattingChange(format, value);
    };

    const handleLinkSubmit = () => {
        if (linkValue.trim()) {
            handleFormattingChange('link', linkValue);
        }
        setShowLinkInput(false);
        setLinkValue('');
    };

    const handleLinkRemove = () => {
        handleFormattingChange('link', '');
        setShowLinkInput(false);
        setLinkValue('');
    };

    if (!isVisible) return null;

    return (
        <>
            <ClickAwayListener onClickAway={() => {
                setShowColorPalette(false);
                setAnchorElFont(null);
                setAnchorElSize(null);
                setAnchorElList(null);
                setAnchorElAlign(null);
                setAnchorElMore(null);
                setShowLinkInput(false);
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
                    {/* Text Color */}
                    <Tooltip title="Text color">
                        <ButtonBase
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setShowColorPalette(!showColorPalette);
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
                                    backgroundColor: '#000000',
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

                    {/* Font Family */}
                    <Tooltip title="Font family">
                        <ButtonBase
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setAnchorElFont(e.currentTarget);
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                borderRadius: '4px',
                                px: 0.5,
                                py: 0.25,
                                minWidth: 'auto',
                                '&:hover': {
                                    backgroundColor: '#F5F5F5',
                                }
                            }}
                        >
                            <Typography variant="body2" sx={{ fontSize: 14, fontWeight: 500, color: '#000000' }}>
                                Aa
                            </Typography>
                            <KeyboardArrowDown
                                fontSize="small"
                                sx={{
                                    color: '#666666',
                                    fontSize: 14,
                                    ml: 0.25,
                                    transform: anchorElFont ? 'rotate(180deg)' : 'rotate(0deg)',
                                }}
                            />
                        </ButtonBase>
                    </Tooltip>
                    <Divider orientation="vertical" flexItem sx={{ borderColor: '#E0E0E0', height: '20px', alignSelf: 'center' }} />

                    {/* Font Size */}
                    <Tooltip title="Font size">
                        <ButtonBase
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setAnchorElSize(e.currentTarget);
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                borderRadius: '4px',
                                px: 0.5,
                                py: 0.25,
                                minWidth: 'auto',
                                '&:hover': {
                                    backgroundColor: '#F5F5F5',
                                }
                            }}
                        >
                            <Typography variant="body2" sx={{ fontSize: 14, fontWeight: 500, color: '#000000' }}>
                                Small
                            </Typography>
                            <KeyboardArrowDown
                                fontSize="small"
                                sx={{
                                    color: '#666666',
                                    fontSize: 14,
                                    ml: 0.25,
                                    transform: anchorElSize ? 'rotate(180deg)' : 'rotate(0deg)',
                                }}
                            />
                        </ButtonBase>
                    </Tooltip>

                    <Divider orientation="vertical" flexItem sx={{ borderColor: '#E0E0E0', height: '20px', alignSelf: 'center' }} />

                    {/* Bold */}
                    <FormattingButton
                        icon={<FormatBold sx={{ fontSize: 16, fontWeight: 'bold' }} />}
                        isActive={currentFormatting.bold}
                        onClick={() => handleFormattingChange('bold', !currentFormatting.bold)}
                        tooltip="Bold"
                        shortcut={`${keyboardModifier}B`}
                    />

                    {/* Strikethrough */}
                    <FormattingButton
                        icon={<StrikethroughS sx={{ fontSize: 16 }} />}
                        isActive={currentFormatting.strikethrough}
                        onClick={() => handleFormattingChange('strikethrough', !currentFormatting.strikethrough)}
                        tooltip="Strikethrough"
                    />

                    {/* Underline */}
                    <FormattingButton
                        icon={<FormatUnderlined sx={{ fontSize: 16 }} />}
                        isActive={currentFormatting.underline}
                        onClick={() => handleFormattingChange('underline', !currentFormatting.underline)}
                        tooltip="Underline"
                        shortcut={`${keyboardModifier}U`}
                    />

                    {/* Link */}
                    <FormattingButton
                        icon={<Link sx={{ fontSize: 16 }} />}
                        isActive={hasLinkSelected}
                        onClick={() => {
                            if (hasLinkSelected) {
                                handleLinkRemove();
                            } else {
                                setShowLinkInput(true);
                            }
                        }}
                        tooltip="Add link"
                    />

                    {/* List Options */}
                    <Tooltip title="List options">
                        <ButtonBase
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setAnchorElList(e.currentTarget);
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
                            {currentFormatting.listType === 'bullet' && <FormatListBulleted sx={{ fontSize: 16 }} />}
                            {currentFormatting.listType === 'number' && <FormatListNumbered sx={{ fontSize: 16 }} />}
                            {currentFormatting.listType === 'none' && <FormatListBulleted sx={{ fontSize: 16, color: '#ccc' }} />}
                            <KeyboardArrowDown
                                fontSize="small"
                                sx={{
                                    color: '#666666',
                                    fontSize: 14,
                                    ml: 0.25,
                                    transform: anchorElList ? 'rotate(180deg)' : 'rotate(0deg)',
                                }}
                            />
                        </ButtonBase>
                    </Tooltip>

                    {/* Text Align */}
                    <Tooltip title="Text alignment">
                        <ButtonBase
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setAnchorElAlign(e.currentTarget);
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
                            {currentFormatting.textAlign === 'left' && <FormatAlignLeft sx={{ fontSize: 16 }} />}
                            {currentFormatting.textAlign === 'center' && <FormatAlignCenter sx={{ fontSize: 16 }} />}
                            {currentFormatting.textAlign === 'right' && <FormatAlignRight sx={{ fontSize: 16 }} />}
                            <KeyboardArrowDown
                                fontSize="small"
                                sx={{
                                    color: '#666666',
                                    fontSize: 14,
                                    ml: 0.25,
                                    transform: anchorElAlign ? 'rotate(180deg)' : 'rotate(0deg)',
                                }}
                            />
                        </ButtonBase>
                    </Tooltip>

                    <Divider orientation="vertical" flexItem sx={{ borderColor: '#E0E0E0', height: '20px', alignSelf: 'center' }} />

                    {/* More options */}
                    <FormattingButton
                        icon={<MoreVert sx={{ fontSize: 16 }} />}
                        isActive={false}
                        onClick={() => setAnchorElMore(anchorElMore ? null : document.activeElement as HTMLElement)}
                        tooltip="More options"
                    />

                    {/* Font Family Menu */}
                    <Menu
                        anchorEl={anchorElFont}
                        open={Boolean(anchorElFont)}
                        onClose={() => setAnchorElFont(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                        slotProps={{
                            paper: {
                                sx: {
                                    borderRadius: '8px',
                                    minWidth: 150,
                                    boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
                                    border: '1px solid rgba(0,0,0,0.08)',
                                }
                            }
                        }}
                    >
                        {Object.entries(FONT_FAMILIES).map(([label, value]) => (
                            <MenuItem
                                key={value}
                                onClick={() => {
                                    handleFormattingChange('fontFamily', value);
                                    setAnchorElFont(null);
                                }}
                                sx={{
                                    py: 1,
                                    px: 2,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <span>{label}</span>
                                {currentFormatting.fontFamily === value && (
                                    <Check sx={{ fontSize: 16, color: '#1976D2' }} />
                                )}
                            </MenuItem>
                        ))}
                    </Menu>

                    {/* Font Size Menu */}
                    <Menu
                        anchorEl={anchorElSize}
                        open={Boolean(anchorElSize)}
                        onClose={() => setAnchorElSize(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                        slotProps={{
                            paper: {
                                sx: {
                                    borderRadius: '8px',
                                    minWidth: 120,
                                    boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
                                    border: '1px solid rgba(0,0,0,0.08)',
                                }
                            }
                        }}
                    >
                        {Object.entries(FONT_SIZES).map(([label, value]) => (
                            <MenuItem
                                key={value}
                                onClick={() => {
                                    handleFormattingChange('fontSize', value);
                                    setAnchorElSize(null);
                                }}
                                sx={{
                                    py: 1,
                                    px: 2,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <span>{label}</span>
                                {currentFormatting.fontSize === value && (
                                    <Check sx={{ fontSize: 16, color: '#1976D2' }} />
                                )}
                            </MenuItem>
                        ))}
                        <Divider sx={{ my: 0.5 }} />
                        <Box sx={{ px: 2, py: 1 }}>
                            <TextField
                                size="small"
                                placeholder="Custom size"
                                value={customFontSize}
                                onChange={(e) => setCustomFontSize(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        handleFormattingChange('fontSize', `${customFontSize}px`);
                                        setAnchorElSize(null);
                                    }
                                }}
                                sx={{
                                    '& .MuiInputBase-input': {
                                        fontSize: 14,
                                        padding: '8px',
                                    }
                                }}
                            />
                        </Box>
                    </Menu>

                    {/* Text Align Menu */}
                    <Menu
                        anchorEl={anchorElAlign}
                        open={Boolean(anchorElAlign)}
                        onClose={() => setAnchorElAlign(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                        slotProps={{
                            paper: {
                                sx: {
                                    borderRadius: '8px',
                                    minWidth: 120,
                                    boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
                                    border: '1px solid rgba(0,0,0,0.08)',
                                }
                            }
                        }}
                    >
                        {[
                            { value: 'left', label: 'Left', icon: <FormatAlignLeft sx={{ fontSize: 16 }} /> },
                            { value: 'center', label: 'Center', icon: <FormatAlignCenter sx={{ fontSize: 16 }} /> },
                            { value: 'right', label: 'Right', icon: <FormatAlignRight sx={{ fontSize: 16 }} /> },
                        ].map((item) => (
                            <MenuItem
                                key={item.value}
                                onClick={() => {
                                    handleFormattingChange('textAlign', item.value);
                                    setAnchorElAlign(null);
                                }}
                                sx={{
                                    py: 1,
                                    px: 2,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {item.icon}
                                    <span>{item.label}</span>
                                </Box>
                                {currentFormatting.textAlign === item.value && (
                                    <Check sx={{ fontSize: 16, color: '#1976D2' }} />
                                )}
                            </MenuItem>
                        ))}
                    </Menu>

                    {/* List Menu */}
                    <Menu
                        anchorEl={anchorElList}
                        open={Boolean(anchorElList)}
                        onClose={() => setAnchorElList(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                        slotProps={{
                            paper: {
                                sx: {
                                    borderRadius: '8px',
                                    minWidth: 120,
                                    boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
                                    border: '1px solid rgba(0,0,0,0.08)',
                                }
                            }
                        }}
                    >
                        {[
                            { value: 'none', label: 'None', icon: <FormatListBulleted sx={{ fontSize: 16, color: '#ccc' }} /> },
                            { value: 'bullet', label: 'Bullet', icon: <FormatListBulleted sx={{ fontSize: 16 }} /> },
                            { value: 'number', label: 'Number', icon: <FormatListNumbered sx={{ fontSize: 16 }} /> },
                        ].map((item) => (
                            <MenuItem
                                key={item.value}
                                onClick={() => {
                                    handleFormattingChange('listType', item.value);
                                    setAnchorElList(null);
                                }}
                                sx={{
                                    py: 1,
                                    px: 2,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    {item.icon}
                                    <span>{item.label}</span>
                                </Box>
                                {currentFormatting.listType === item.value && (
                                    <Check sx={{ fontSize: 16, color: '#1976D2' }} />
                                )}
                            </MenuItem>
                        ))}
                    </Menu>

                    {/* More Options Menu */}
                    <Menu
                        anchorEl={anchorElMore}
                        open={Boolean(anchorElMore)}
                        onClose={() => setAnchorElMore(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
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
                        <MenuItem
                            onClick={() => {
                                setAnchorElMore(null);
                                // Delete functionality
                                const selection = document.getSelection();
                                if (selection && selection.rangeCount > 0) {
                                    selection.deleteFromDocument();
                                }
                            }}
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                px: 2,
                            }}
                        >
                            <span>Delete</span>
                            <span style={{ color: '#888', fontSize: 13, fontStyle: 'italic' }}>
                                backspace
                            </span>
                        </MenuItem>

                        {/* Divider */}
                        <Divider sx={{ my: 0.5 }} />

                        {/* Second Section */}
                        <MenuItem
                            onClick={() => {
                                setAnchorElMore(null);
                                // Add comment functionality - placeholder for now
                                console.log('Add comment clicked');
                            }}
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                px: 2,
                            }}
                        >
                            <span>Add comment</span>
                            <span></span>
                        </MenuItem>

                        <MenuItem
                            onClick={() => {
                                setAnchorElMore(null);
                                // Wrap in section functionality - placeholder for now
                                console.log('Wrap in section clicked');
                            }}
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                px: 2,
                            }}
                        >
                            <span>Wrap in a section</span>
                            <span></span>
                        </MenuItem>
                    </Menu>
                </Box>
            </ClickAwayListener>

            {/* Color Palette */}
            {showColorPalette && (
                <Box
                    sx={{
                        position: 'absolute',
                        left: position.x,
                        top: position.y,
                        transform: 'translate(-50%, -200%)',
                        zIndex: 10001,
                        backgroundColor: '#FFFFFF',
                        borderRadius: '8px',
                        boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
                        border: '1px solid rgba(0,0,0,0.08)',
                        padding: '12px',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(9, 24px)',
                        gap: '6px',
                        pointerEvents: 'auto',
                    }}
                >
                    {TEXT_COLORS.map((color) => (
                        <Box
                            key={color}
                            onClick={() => {
                                handleFormattingChange('color', color);
                                setShowColorPalette(false);
                            }}
                            sx={{
                                width: 24,
                                height: 24,
                                backgroundColor: color,
                                borderRadius: '4px',
                                border: color === '#FFFFFF' ? '1px solid #E0E0E0' : '1px solid transparent',
                                cursor: 'pointer',
                                position: 'relative',
                                '&:hover': {
                                    transform: 'scale(1.1)',
                                    zIndex: 1
                                }
                            }}
                        >
                            {currentFormatting.color === color && (
                                <Check
                                    sx={{
                                        position: 'absolute',
                                        top: 2,
                                        left: 2,
                                        fontSize: 16,
                                        color: color === '#FFFFFF' ? '#000' : '#fff'
                                    }}
                                />
                            )}
                        </Box>
                    ))}
                </Box>
            )}

            {/* Link Input */}
            {showLinkInput && (
                <Box
                    sx={{
                        position: 'absolute',
                        left: position.x,
                        top: position.y,
                        transform: 'translate(-50%, -200%)',
                        zIndex: 10001,
                        backgroundColor: '#FFFFFF',
                        borderRadius: '8px',
                        boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
                        border: '1px solid rgba(0,0,0,0.08)',
                        padding: '12px',
                        minWidth: 300,
                        pointerEvents: 'auto',
                    }}
                >
                    <Typography variant="subtitle2" gutterBottom>
                        Add Link
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <InputBase
                            ref={linkInputRef}
                            placeholder="Enter URL"
                            value={linkValue}
                            onChange={(e) => setLinkValue(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleLinkSubmit();
                                } else if (e.key === 'Escape') {
                                    setShowLinkInput(false);
                                    setLinkValue('');
                                }
                            }}
                            sx={{
                                flex: 1,
                                border: '1px solid #E0E0E0',
                                borderRadius: '4px',
                                padding: '8px 12px',
                                fontSize: 14,
                            }}
                            autoFocus
                        />
                        <IconButton
                            size="small"
                            onClick={handleLinkSubmit}
                            disabled={!linkValue.trim()}
                            sx={{
                                backgroundColor: '#1976D2',
                                color: 'white',
                                '&:hover': {
                                    backgroundColor: '#1565C0',
                                },
                                '&:disabled': {
                                    backgroundColor: '#E0E0E0',
                                    color: '#999',
                                }
                            }}
                        >
                            <Check sx={{ fontSize: 16 }} />
                        </IconButton>
                    </Box>
                </Box>
            )}
        </>
    );
};
