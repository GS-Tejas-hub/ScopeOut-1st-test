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
import writeTextIcon from '../../assets/writetext.svg';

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

interface TextToolProps {
    position: { x: number; y: number };
    onMouseLeave: () => void;
    onTextSubmit: (text: string, formatting: any) => void;
    onCancel: () => void;
}

interface TextToolbarProps {
    onFormattingChange: (format: string, value: any) => void;
    currentFormatting: any;
    editorRef?: React.RefObject<HTMLDivElement | null>;
}

// Formatting Button Component
const FormattingButton = ({ title, selected, onClick, Icon }: {
    title: string;
    selected: boolean;
    onClick: () => void;
    Icon: React.ElementType;
}) => (
    <Tooltip title={title}>
        <IconButton
            size="small"
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
            sx={{
                color: selected ? '#4B2996' : 'rgba(0,0,0,0.6)',
                backgroundColor: selected ? '#EDE9FE' : 'transparent',
                boxShadow: 'none',
                border: 'none',
                borderRadius: '6px',
                transition: 'all 0.2s ease',
                '&:hover': {
                    borderRadius: "6px",
                    backgroundColor: selected ? '#DDD6FE' : '#F3F4F6',
                    color: selected ? '#4B2996' : 'rgba(0,0,0,0.87)',
                    transform: 'scale(1.05)',
                },
            }}
        >
            <Icon fontSize="small" />
        </IconButton>
    </Tooltip>
);

export const TextToolbar: React.FC<TextToolbarProps> = ({ onFormattingChange, currentFormatting, editorRef }) => {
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
        return () => {
            document.removeEventListener('selectionchange', handleSelectionChange);
        };
    }, []);

    // Helper function to close all menus
    const closeAllMenus = () => {
        setShowColorPalette(false);
        setAnchorElFont(null);
        setAnchorElSize(null);
        setAnchorElAlign(null);
        setAnchorElList(null);
        setAnchorElMore(null);
    };

    const handleColorSelect = (color: string) => {
        document.execCommand('foreColor', false, color);
        onFormattingChange('color', color);
        setShowColorPalette(false);
    };

    const handleFontFamilySelect = (fontFamily: string) => {
        const fontValue = FONT_FAMILIES[fontFamily as keyof typeof FONT_FAMILIES];
        document.execCommand('fontName', false, fontValue);
        onFormattingChange('fontFamily', fontFamily);
        setAnchorElFont(null);
    };

    const handleFontSizeSelect = (fontSize: string) => {
        // execCommand fontSize uses 1-7, but we can use inline styles
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            try {
                const span = document.createElement('span');
                span.style.fontSize = fontSize;
                // Extract contents and put them in the span
                const contents = range.extractContents();
                span.appendChild(contents);
                range.insertNode(span);
            } catch (e) {
                // Fallback: just apply to current selection
                console.warn('Could not apply font size', e);
            }
        }
        onFormattingChange('fontSize', fontSize);
        setAnchorElSize(null);
    };

    const handleAlignmentSelect = (alignment: string) => {
        const alignCommands: { [key: string]: string } = {
            left: 'justifyLeft',
            center: 'justifyCenter',
            right: 'justifyRight',
            justify: 'justifyFull'
        };
        document.execCommand(alignCommands[alignment] || 'justifyLeft');
        onFormattingChange('textAlign', alignment);
        setAnchorElAlign(null);
    };

    // Restore saved selection for link insertion
    const restoreSelection = () => {
        if (savedSelection) {
            const selection = window.getSelection();
            selection?.removeAllRanges();
            selection?.addRange(savedSelection);
        }
    };

    const handleLink = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            setSavedSelection(selection.getRangeAt(0));
        }
        setShowLinkInput(true);
        setTimeout(() => {
            if (linkInputRef.current) linkInputRef.current.focus();
        }, 100);
    };

    const handleRemoveLink = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const linkElement = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
                ? (range.commonAncestorContainer as Element).closest('a')
                : (range.commonAncestorContainer.parentElement?.closest('a'));

            if (linkElement) {
                // Replace the link with its text content
                const linkText = linkElement.textContent || '';
                linkElement.parentNode?.replaceChild(document.createTextNode(linkText), linkElement);
            } else {
                // Try to remove link using execCommand
                document.execCommand('unlink');
            }
        }
        closeAllMenus();
    };

    return (
        <>
            {/* Floating Insert Link UI */}
            {showLinkInput && (
                <ClickAwayListener onClickAway={() => setShowLinkInput(false)}>
                    <Paper
                        elevation={3}
                        sx={{
                            position: 'absolute',
                            top: -124,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            zIndex: 20,
                            px: 2,
                            py: 1.5,
                            borderRadius: 2,
                            minWidth: 320,
                            display: 'flex',
                            alignItems: 'center',
                            boxShadow: '0 2px 12px rgba(0,0,0,0.10)',
                        }}
                    >
                        <InputBase
                            inputRef={linkInputRef}
                            value={linkValue}
                            onChange={e => setLinkValue(e.target.value)}
                            onPaste={async (e) => {
                                // Handle paste specifically for the link input
                                e.stopPropagation();
                                try {
                                    const clipboardData = e.clipboardData || (window as any).clipboardData;
                                    const pastedText = clipboardData.getData('text/plain');
                                    if (pastedText) {
                                        setLinkValue(pastedText);
                                    }
                                } catch (err) {
                                    console.error('Failed to handle paste in link input:', err);
                                }
                            }}
                            onKeyDown={e => {
                                if (e.key === 'Enter' && linkValue) {
                                    setShowLinkInput(false);
                                    setTimeout(() => {
                                        restoreSelection();
                                        // Ensure URL has proper protocol
                                        let formattedUrl = linkValue.trim();
                                        if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://') && !formattedUrl.startsWith('mailto:') && !formattedUrl.startsWith('tel:')) {
                                            formattedUrl = 'https://' + formattedUrl;
                                        }
                                        // Create link with proper attributes
                                        const linkHTML = `<a href="${formattedUrl}" target="_blank" rel="noopener noreferrer">${window.getSelection()?.toString() || linkValue}</a>`;
                                        document.execCommand('insertHTML', false, linkHTML);
                                        setLinkValue('');
                                    }, 0);
                                } else if (e.key === 'Escape') {
                                    setShowLinkInput(false);
                                    setLinkValue('');
                                }
                            }}
                            onBlur={() => {
                                setShowLinkInput(false);
                                setLinkValue('');
                            }}
                            placeholder="Enter or paste link"
                            sx={{
                                flex: 1,
                                fontSize: 18,
                                px: 1,
                                background: '#FAFAFA !important',
                                borderRadius: 1,
                                border: 'none',
                                outline: 'none',
                                '::placeholder': {
                                    color: '#BDBDBD',
                                    opacity: 1,
                                    fontWeight: 400,
                                },
                            }}
                        />
                    </Paper>
                </ClickAwayListener>
            )}
            <ClickAwayListener onClickAway={closeAllMenus}>
                <Box
                    sx={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        p: 0.5,
                        bgcolor: '#fff',
                        borderRadius: '10px',
                        background: '#FFF !important',
                        zIndex: 15,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        minWidth: 'fit-content',
                        maxWidth: '90%'
                    }}
                >
                    {/* Color Picker */}
                    <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                        <Tooltip title="Text Color">
                            <ButtonBase
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowColorPalette(!showColorPalette);
                                }}
                                onMouseDown={(e) => e.stopPropagation()}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    borderRadius: '6px',
                                    p: 0.5,
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                        backgroundColor: '#F3F4F6',
                                        transform: 'scale(1.05)',
                                    }
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 24,
                                        height: 24,
                                        borderRadius: 1,
                                        border: (['#FFFFFF','#F5F5F5','#FFFF99','#90EE90','#87CEEB','#DDA0DD','#FFB6C1'].includes((currentFormatting.color || '').toUpperCase())) ? '1px solid #e0e0e0' : 'none',
                                        background: `${(currentFormatting.color || '#000000')} !important`,
                                    }}
                                />
                                <KeyboardArrowDown
                                    fontSize="small"
                                    sx={{
                                        ml: 0.5,
                                        color: '#666',
                                        transform: showColorPalette ? 'rotate(180deg)' : 'rotate(0deg)',
                                    }}
                                />
                            </ButtonBase>
                        </Tooltip>

                        {showColorPalette && (
                            <ClickAwayListener onClickAway={() => setShowColorPalette(false)}>
                                <Paper
                                    elevation={2}
                                    sx={{
                                        position: 'absolute',
                                        left: -100,
                                        bottom: 'calc(100% + 22px)',
                                        zIndex: 10,
                                        p: 1,
                                        borderRadius: '8px',
                                        background: '#fff !important',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                    }}
                                >
                                    {/* Color Grid - 2 rows x 10 columns */}
                                    <Box
                                        sx={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(10, 1fr)',
                                            gridTemplateRows: 'repeat(2, 1fr)',
                                            gap: '2px',
                                            width: '180px',
                                            mb: 0.5,
                                        }}
                                    >
                                        {TEXT_COLORS.map((color, index) => (
                                            <Box
                                                key={index}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleColorSelect(color);
                                                }}
                                                sx={{
                                                    width: 16,
                                                    height: 16,
                                                    borderRadius: '3px',
                                                    backgroundColor: `${color} !important`,
                                                    border: color === '#FFFFFF' || color === '#F5F5F5' || color === '#FFFF99' || color === '#90EE90' || color === '#87CEEB' || color === '#DDA0DD' || color === '#FFB6C1'
                                                        ? '1px solid #e0e0e0'
                                                        : 'none',
                                                    cursor: 'pointer',
                                                    position: 'relative',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    transition: 'transform 0.1s ease',
                                                    '&:hover': {
                                                        transform: 'scale(1.1)',
                                                        border: '1px solid rgba(0,0,0,0.3)',
                                                        backgroundColor: `${color} !important`, // Keep original color on hover
                                                    },
                                                }}
                                            >
                                                {currentFormatting.color === color && (
                                                    <Check
                                                        sx={{
                                                            fontSize: 10,
                                                            color: color === '#FFFFFF' || color === '#F5F5F5' || color === '#FFFF99' || color === '#90EE90' || color === '#87CEEB' || color === '#DDA0DD' || color === '#FFB6C1'
                                                                ? '#000'
                                                                : '#fff',
                                                            position: 'absolute',
                                                            zIndex: 2,
                                                            fontWeight: 'bold',
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                        ))}
                                    </Box>

                                    {/* Gradient Swatch */}
                                    <Tooltip title="Apply gradient to selected text">
                                        <Box
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                // Apply gradient to selected text
                                                const selection = document.getSelection();
                                                if (selection && selection.rangeCount > 0) {
                                                    const range = selection.getRangeAt(0);
                                                    const span = document.createElement('span');
                                                    span.style.background = 'linear-gradient(90deg, #FF0000 0%, #00FFFF 100%)';
                                                    span.style.webkitBackgroundClip = 'text';
                                                    span.style.webkitTextFillColor = 'transparent';
                                                    span.style.backgroundClip = 'text';

                                                    try {
                                                        const contents = range.extractContents();
                                                        span.appendChild(contents);
                                                        range.insertNode(span);
                                                    } catch (error) {
                                                        console.warn('Could not apply gradient:', error);
                                                    }
                                                }
                                                setShowColorPalette(false);
                                            }}
                                            sx={{
                                                width: '100%',
                                                height: 16,
                                                borderRadius: '3px',
                                                background: 'linear-gradient(90deg, #FF0000 0%, #00FFFF 100%) !important',
                                                border: '1px solid #e0e0e0',
                                                cursor: 'pointer',
                                                position: 'relative',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                transition: 'transform 0.1s ease',
                                                '&:hover': {
                                                    transform: 'scale(1.02)',
                                                    border: '1px solid rgba(0,0,0,0.3)',
                                                    background: 'linear-gradient(90deg, #FF0000 0%, #00FFFF 100%) !important', // Keep gradient on hover
                                                },
                                            }}
                                        />
                                    </Tooltip>
                                </Paper>
                            </ClickAwayListener>
                        )}
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

                    {/* Font Style Dropdown */}
                    <Box>
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                setAnchorElFont(e.currentTarget);
                            }}
                            onMouseDown={(e) => e.stopPropagation()}
                            sx={{
                                px: 1,
                                borderRadius: '6px',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    borderRadius: "6px",
                                    backgroundColor: '#F3F4F6',
                                    transform: 'scale(1.05)',
                                },
                            }}
                        >
                            <Typography variant="body2" sx={{ mr: 0.5, fontWeight: 500, color: '#000000' }}>Aa</Typography>
                            <KeyboardArrowDown fontSize="small" />
                        </IconButton>
                        <Menu
                            anchorEl={anchorElFont}
                            open={Boolean(anchorElFont)}
                            onClose={() => setAnchorElFont(null)}
                            onClick={(e) => e.stopPropagation()}
                            PaperProps={{ sx: { minWidth: 180, mt: 2.5 } }}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                        >
                            {Object.keys(FONT_FAMILIES).map((family) => {
                                // User-friendly labels
                                const label = family === 'Sans-serif' ? 'Sans Serif' : 'Sans';
                                return (
                                    <MenuItem
                                        key={family}
                                        onClick={() => handleFontFamilySelect(family as keyof typeof FONT_FAMILIES)}
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            minWidth: 135,
                                            width: '165px',
                                            gap: 1,
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                                            <span style={{ fontSize: 14, marginRight: 2 }}>Aa</span>
                                            <span style={{ fontSize: 14, marginRight: 2 }}>-</span>
                                            <span style={{ fontSize: 14 }}>{label}</span>
                                        </Box>
                                        {currentFormatting.fontFamily === family && (
                                            <Check sx={{ color: '#000000', fontSize: 20, ml: 2 }} />
                                        )}
                                    </MenuItem>
                                );
                            })}
                        </Menu>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

                    {/* Font Size Dropdown */}
                    <Box>
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                setAnchorElSize(e.currentTarget);
                            }}
                            onMouseDown={(e) => e.stopPropagation()}
                            sx={{
                                px: 1,
                                borderRadius: '6px',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    borderRadius: "6px",
                                    backgroundColor: '#F3F4F6',
                                    transform: 'scale(1.05)',
                                },
                            }}
                        >
                            <Typography variant="body2" sx={{ mr: 0.5, fontWeight: 500, color: '#000000' }}>
                                {Object.entries(FONT_SIZES).find(([_, size]) => size === currentFormatting.fontSize)?.[0] || customFontSize + 'px'}
                            </Typography>
                            <KeyboardArrowDown fontSize="small" />
                        </IconButton>
                        <Menu
                            anchorEl={anchorElSize}
                            open={Boolean(anchorElSize)}
                            onClose={() => setAnchorElSize(null)}
                            onClick={(e) => e.stopPropagation()}
                            PaperProps={{ sx: { minWidth: 127, width: '127px', mt: 2.5 } }}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                        >
                            {Object.entries(FONT_SIZES).map(([name, value]) => (
                                <MenuItem
                                    key={name}
                                    selected={currentFormatting.fontSize === value}
                                    onClick={() => {
                                        handleFontSizeSelect(value);
                                        setCustomFontSize(value.replace('px', ''));
                                    }}
                                    sx={{ fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '127px' }}
                                >
                                    {name}
                                    {currentFormatting.fontSize === value && (
                                        <Check sx={{ color: '#000000', fontSize: 20 }} />
                                    )}
                                </MenuItem>
                            ))}
                            {/* Custom px input */}
                            <Box sx={{ display: 'flex', alignItems: 'center', px: 1, py: 1, gap: 1 }}>
                                <Box sx={{ position: 'relative' }}>
                                    <TextField
                                        value={customFontSize}
                                        onChange={e => {
                                            const val = e.target.value.replace(/[^0-9]/g, '');
                                            setCustomFontSize(val);
                                        }}
                                        onBlur={() => {
                                            if (customFontSize) {
                                                handleFontSizeSelect(customFontSize + 'px');
                                                setAnchorElSize(null);
                                            }
                                        }}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter' && customFontSize) {
                                                handleFontSizeSelect(customFontSize + 'px');
                                                setAnchorElSize(null);
                                            }
                                        }}
                                        placeholder="16"
                                        variant="outlined"
                                        size="small"
                                        inputProps={{
                                            style: {
                                                width: '90px',
                                                textAlign: 'left',
                                                fontSize: 12,
                                                color: '#000000',
                                                fontWeight: 500,
                                                padding: '8px',
                                                border: 'none',
                                                outline: 'none',
                                            }
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                borderRadius: '8px',
                                                border: '1px solid #747D8C',
                                                background: '#fff !important',
                                                boxShadow: 'none',
                                                '&:hover': {
                                                    borderColor: '#000000',
                                                },
                                                '&.Mui-focused': {
                                                    borderColor: '#000000',
                                                    boxShadow: '0 0 0 2px rgba(0, 0, 0, 0.1)',
                                                },
                                                '& fieldset': {
                                                    border: 'none',
                                                }
                                            }
                                        }}
                                    />
                                    <Typography
                                        sx={{
                                            position: 'absolute',
                                            right: 8,
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            fontSize: 12,
                                            fontWeight: 400,
                                            color: '#9CA3AF',
                                            pointerEvents: 'none',
                                            userSelect: 'none'
                                        }}
                                    >
                                        px
                                    </Typography>
                                </Box>
                            </Box>
                        </Menu>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

                    {/* Formatting buttons */}
                    <FormattingButton
                        title={`Bold (${keyboardModifier}+B)`}
                        selected={currentFormatting.bold || false}
                        onClick={() => {
                            document.execCommand('bold');
                            onFormattingChange('bold', !currentFormatting.bold);
                        }}
                        Icon={FormatBold}
                    />
                    <FormattingButton
                        title={`Italic (${keyboardModifier}+I)`}
                        selected={currentFormatting.italic || false}
                        onClick={() => {
                            document.execCommand('italic');
                            onFormattingChange('italic', !currentFormatting.italic);
                        }}
                        Icon={FormatItalic}
                    />
                    <FormattingButton
                        title={`Underline (${keyboardModifier}+U)`}
                        selected={currentFormatting.underline || false}
                        onClick={() => {
                            document.execCommand('underline');
                            onFormattingChange('underline', !currentFormatting.underline);
                        }}
                        Icon={FormatUnderlined}
                    />
                    <FormattingButton
                        title="Strikethrough"
                        selected={currentFormatting.strikethrough || false}
                        onClick={() => {
                            document.execCommand('strikethrough');
                            onFormattingChange('strikethrough', !currentFormatting.strikethrough);
                        }}
                        Icon={StrikethroughS}
                    />

                    {/* Link/Unlink Button - Shows Link icon when no link selected, LinkOff when link is selected */}
                    <Tooltip title={hasLinkSelected ? "Remove Link" : `Insert Link (${keyboardModifier}+K)`}>
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (hasLinkSelected) {
                                    handleRemoveLink();
                                } else {
                                    handleLink();
                                }
                            }}
                            onMouseDown={(e) => e.stopPropagation()}
                            sx={{
                                borderRadius: '6px',
                                transition: 'all 0.2s ease',
                                backgroundColor: hasLinkSelected ? '#EDE9FE' : 'transparent',
                                color: hasLinkSelected ? '#4B2996' : 'rgba(0,0,0,0.6)',
                                '&:hover': {
                                    borderRadius: "6px",
                                    backgroundColor: hasLinkSelected ? '#DDD6FE' : '#F3F4F6',
                                    transform: 'scale(1.05)',
                                },
                            }}
                        >
                            {hasLinkSelected ? <LinkOff fontSize="small" /> : <Link fontSize="small" />}
                        </IconButton>
                    </Tooltip>

                    {/* List Dropdown */}
                    <Tooltip title="List Options">
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                setAnchorElList(e.currentTarget);
                            }}
                            sx={{
                                borderRadius: '6px',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    borderRadius: "6px",
                                    backgroundColor: '#F3F4F6',
                                    transform: 'scale(1.05)',
                                },
                            }}
                        >
                            <FormatListBulleted fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Menu
                        anchorEl={anchorElList}
                        open={Boolean(anchorElList)}
                        onClose={() => setAnchorElList(null)}
                        PaperProps={{ sx: { minWidth: 180, mt: 2.5 } }}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    >
                        <MenuItem
                            selected={currentFormatting.listType === 'bullet'}
                            onClick={() => {
                                document.execCommand('insertUnorderedList');
                                onFormattingChange('listType', currentFormatting.listType === 'bullet' ? 'none' : 'bullet');
                                setAnchorElList(null);
                            }}
                        >
                            <FormatListBulleted fontSize="small" style={{ marginRight: 8 }} /> With Bullet
                            {currentFormatting.listType === 'bullet' && <Check sx={{ ml: 'auto', color: '#000000' }} />}
                        </MenuItem>
                        <MenuItem
                            selected={currentFormatting.listType === 'number'}
                            onClick={() => {
                                document.execCommand('insertOrderedList');
                                onFormattingChange('listType', currentFormatting.listType === 'number' ? 'none' : 'number');
                                setAnchorElList(null);
                            }}
                        >
                            <FormatListNumbered fontSize="small" style={{ marginRight: 8 }} /> With No. Bullet
                            {currentFormatting.listType === 'number' && <Check sx={{ ml: 'auto', color: '#000000' }} />}
                        </MenuItem>
                        <MenuItem
                            selected={currentFormatting.listType === 'none'}
                            onClick={() => {
                                onFormattingChange('listType', 'none');
                                setAnchorElList(null);
                            }}
                        >
                            <span style={{ width: 24, display: 'inline-block', marginRight: 8 }}>—</span> No List
                            {currentFormatting.listType === 'none' && <Check sx={{ ml: 'auto', color: '#000000' }} />}
                        </MenuItem>
                    </Menu>


                    {/* Alignment Dropdown */}
                    <Box>
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                setAnchorElAlign(e.currentTarget);
                            }}
                            sx={{
                                px: 1,
                                borderRadius: '6px',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                    borderRadius: "6px",
                                    backgroundColor: '#F3F4F6',
                                    transform: 'scale(1.05)',
                                },
                            }}
                        >
                            <FormatAlignLeft sx={{ fontSize: 16 }} />
                        </IconButton>

                        <Menu
                            anchorEl={anchorElAlign}
                            open={Boolean(anchorElAlign)}
                            onClose={() => setAnchorElAlign(null)}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                            PaperProps={{
                                sx: {
                                    borderRadius: '8px',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
                                    // minWidth: 120,
                                    p: 1,
                                    pt: 0,
                                    pb: 0,
                                    backgroundColor: '#fff !important',
                                    border: '1px solid rgba(0,0,0,0.05)',
                                }
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    gap: 0.5,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                            >
                                <Tooltip title="Align Left">
                                    <IconButton
                                        size="small"
                                        onClick={() => handleAlignmentSelect('left')}
                                        sx={{
                                            p: 0.5,
                                            borderRadius: '4px',
                                            color: '#000',
                                            backgroundColor: currentFormatting.textAlign === 'left' ? '#F3F4F6' : 'transparent',
                                            '&:hover': {
                                                backgroundColor: currentFormatting.textAlign === 'left' ? '#F3F4F6' : 'rgba(0,0,0,0.05)',
                                            },
                                        }}
                                    >
                                        <FormatAlignLeft sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Tooltip>

                                <Tooltip title="Align Center">
                                    <IconButton
                                        size="small"
                                        onClick={() => handleAlignmentSelect('center')}
                                        sx={{
                                            p: 0.5,
                                            borderRadius: '4px',
                                            color: '#000',
                                            backgroundColor: currentFormatting.textAlign === 'center' ? '#F3F4F6' : 'transparent',
                                            '&:hover': {
                                                backgroundColor: currentFormatting.textAlign === 'center' ? '#F3F4F6' : 'rgba(0,0,0,0.05)',
                                            },
                                        }}
                                    >
                                        <FormatAlignCenter sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Tooltip>

                                <Tooltip title="Align Right">
                                    <IconButton
                                        size="small"
                                        onClick={() => handleAlignmentSelect('right')}
                                        sx={{
                                            p: 0.5,
                                            borderRadius: '4px',
                                            color: '#000',
                                            backgroundColor: currentFormatting.textAlign === 'right' ? '#F3F4F6' : 'transparent',
                                            '&:hover': {
                                                backgroundColor: currentFormatting.textAlign === 'right' ? '#F3F4F6' : 'rgba(0,0,0,0.05)',
                                            },
                                        }}
                                    >
                                        <FormatAlignRight sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Menu>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                    {/* More Options */}
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            // Preserve current selection before opening the menu (portal steals focus)
                            const selection = window.getSelection();
                            if (selection && selection.rangeCount > 0) {
                                setSavedSelection(selection.getRangeAt(0).cloneRange());
                            }
                            setAnchorElMore(e.currentTarget);
                        }}
                        sx={{
                            color: 'rgba(0,0,0,0.6)',
                            borderRadius: '6px',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                backgroundColor: '#F3F4F6',
                                transform: 'scale(1.05)',
                            },
                        }}
                    >
                        <MoreVert fontSize="small" />
                    </IconButton>

                    <Menu
                        anchorEl={anchorElMore}
                        open={Boolean(anchorElMore)}
                        onClose={() => setAnchorElMore(null)}
                        PaperProps={{
                            sx: {
                                minWidth: 200,
                                mt: 1,
                                borderRadius: '8px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                border: '1px solid rgba(0,0,0,0.05)',
                            }
                        }}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                        {/* First Section */}
                        <MenuItem
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                // Restore selection and ensure editor keeps focus
                                restoreSelection();
                                if (editorRef?.current) editorRef.current.focus();
                                // Prefer native copy (keeps formatting/undo when applicable)
                                let copied = false;
                                try {
                                    copied = document.execCommand('copy');
                                } catch (_) {}

                                let text = '';
                                if (!copied) {
                                    const selection = document.getSelection();
                                    text = selection?.toString() || savedSelection?.toString() || '';
                                    if (text) {
                                        try {
                                            navigator.clipboard.writeText(text).catch(() => {});
                                            copied = true;
                                        } catch (_) {}
                                    }
                                }

                                // Final fallback: hidden textarea
                                if (!copied) {
                                    try {
                                        const fallback = document.createElement('textarea');
                                        text = text || editorRef?.current?.innerText || '';
                                        fallback.value = text;
                                        fallback.style.position = 'fixed';
                                        fallback.style.left = '-9999px';
                                        document.body.appendChild(fallback);
                                        fallback.focus();
                                        fallback.select();
                                        document.execCommand('copy');
                                        document.body.removeChild(fallback);
                                    } catch (_) {}
                                }

                                setAnchorElMore(null);
                            }}
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                px: 2,
                            }}
                        >
                            <span>Copy</span>
                            <span style={{ color: '#888', fontSize: 13, fontStyle: 'italic' }}>
                                {keyboardModifier.toLowerCase()}+c
                            </span>
                        </MenuItem>

                        <MenuItem
                            onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                restoreSelection();
                                if (editorRef?.current) editorRef.current.focus();
                                let success = false;
                                try { success = document.execCommand('cut'); } catch (_) {}
                                if (!success) {
                                    const selection = document.getSelection();
                                    if (selection && selection.toString()) {
                                        try { await navigator.clipboard.writeText(selection.toString()); } catch {}
                                        selection.deleteFromDocument();
                                    }
                                }
                                setAnchorElMore(null);
                            }}
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                px: 2,
                            }}
                        >
                            <span>Cut</span>
                            <span style={{ color: '#888', fontSize: 13, fontStyle: 'italic' }}>
                                {keyboardModifier.toLowerCase()}+x
                            </span>
                        </MenuItem>

                        <MenuItem
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                restoreSelection();
                                if (editorRef?.current) editorRef.current.focus();
                                navigator.clipboard.readText().then(text => {
                                    if (!text) return;
                                    try {
                                        // Prefer execCommand to integrate with undo stack
                                        const ok = document.execCommand('insertText', false, text);
                                        if (ok) return;
                                    } catch (_) {}
                                    const selection = document.getSelection();
                                    if (selection && selection.rangeCount > 0) {
                                        const range = selection.getRangeAt(0);
                                        range.deleteContents();
                                        range.insertNode(document.createTextNode(text));
                                    }
                                }).finally(() => setAnchorElMore(null));
                            }}
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                px: 2,
                            }}
                        >
                            <span>Paste</span>
                            <span style={{ color: '#888', fontSize: 13, fontStyle: 'italic' }}>
                                {keyboardModifier.toLowerCase()}+v
                            </span>
                        </MenuItem>

                        <MenuItem
                            onClick={() => {
                                setAnchorElMore(null);
                                // Duplicate functionality - copy current text and paste it
                                const editorElement = editorRef?.current;
                                if (editorElement) {
                                    const text = editorElement.innerText;
                                    if (text) {
                                        // Insert the same content after current position
                                        const selection = document.getSelection();
                                        if (selection && selection.rangeCount > 0) {
                                            const range = selection.getRangeAt(0);
                                            range.insertNode(document.createTextNode(' ' + text));
                                        }
                                    }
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
                            <span>Duplicate</span>
                            <span style={{ color: '#888', fontSize: 13, fontStyle: 'italic' }}>
                                {keyboardModifier.toLowerCase()}+d
                            </span>
                        </MenuItem>

                        <MenuItem
                            onClick={() => {
                                setAnchorElMore(null);
                                // Copy link functionality
                                const selection = document.getSelection();
                                if (selection && selection.rangeCount > 0) {
                                    const range = selection.getRangeAt(0);
                                    const linkElement = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
                                        ? (range.commonAncestorContainer as Element).closest('a')
                                        : (range.commonAncestorContainer.parentElement?.closest('a'));

                                    if (linkElement) {
                                        const href = linkElement.getAttribute('href');
                                        if (href) {
                                            navigator.clipboard.writeText(href);
                                        }
                                    }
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
                            <span>Copy link</span>
                            <span></span>
                        </MenuItem>

                        <MenuItem
                            onClick={() => {
                                setAnchorElMore(null);
                                // Delete functionality
                                const selection = document.getSelection();
                                if (selection && selection.toString()) {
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
            </ClickAwayListener >
        </>
    );
};

const TextTool: React.FC<TextToolProps> = ({ position, onMouseLeave, onTextSubmit, onCancel }) => {
    const [text, setText] = useState('');
    const [formatting, setFormatting] = useState({
        color: '#000000',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '16px',
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        link: '',
        listType: 'none',
        textAlign: 'left',
    });
    const [isEditing, setIsEditing] = useState(false);
    const editorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (editorRef.current) {
            editorRef.current.focus();
        }
    }, []);

    const handleFormattingChange = useCallback((format: string, value: any) => {
        setFormatting(prev => ({
            ...prev,
            [format]: value,
        }));
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        const isMod = e.metaKey || e.ctrlKey;

        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            handleCancel();
        } else if (isMod && e.key.toLowerCase() === 'b') {
            e.preventDefault();
            document.execCommand('bold');
        } else if (isMod && e.key.toLowerCase() === 'i') {
            e.preventDefault();
            document.execCommand('italic');
        } else if (isMod && e.key.toLowerCase() === 'u') {
            e.preventDefault();
            document.execCommand('underline');
        } else if (isMod && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            // Duplicate functionality
            if (editorRef.current) {
                const text = editorRef.current.innerText;
                if (text) {
                    const selection = document.getSelection();
                    if (selection && selection.rangeCount > 0) {
                        const range = selection.getRangeAt(0);
                        range.insertNode(document.createTextNode(' ' + text));
                    }
                }
            }
        }
    };

    const handleSubmit = () => {
        if (editorRef.current) {
            const content = editorRef.current.innerHTML;
            const textContent = editorRef.current.innerText;
            if (textContent.trim()) {
                onTextSubmit(content, formatting);
            }
        }
        handleCancel();
    };

    const handleCancel = () => {
        setText('');
        setFormatting({
            color: '#000000',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '16px',
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            link: '',
            listType: 'none',
            textAlign: 'left',
        });
        setIsEditing(false);
        onCancel();
    };

    const handleInputFocus = () => {
        setIsEditing(true);
    };

    const handleInputBlur = () => {
        setIsEditing(false);
    };

    const handleToolbarMouseLeave = () => {
        if (!isEditing && !text.trim()) {
            onMouseLeave();
        }
    };

    const getInputStyles = () => {
        const styles: React.CSSProperties = {
            fontSize: formatting.fontSize,
            fontFamily: formatting.fontFamily,
            color: formatting.color,
            fontWeight: formatting.bold ? 'bold' : 'normal',
            fontStyle: formatting.italic ? 'italic' : 'normal',
            textDecoration: [
                formatting.underline ? 'underline' : '',
                formatting.strikethrough ? 'line-through' : '',
            ].filter(Boolean).join(' ') || 'none',
            textAlign: formatting.textAlign as any,
            width: '100%',
            border: 'none',
            outline: 'none',
            backgroundColor: 'transparent',
            padding: '0',
            minHeight: 'auto',
            resize: 'none',
            boxShadow: 'none',
        };

        return styles;
    };

    return (
        <Box
            sx={{
                position: 'fixed',
                left: position.x,
                top: position.y,
                zIndex: 1000,
            }}
            onMouseLeave={handleToolbarMouseLeave}
        >
            {/* Toolbar - Only show when user starts typing */}
            {text.trim().length > 0 && (
                <Box
                    data-text-toolbar="true"
                    sx={{ position: 'absolute', left: '50%', top: 0, transform: 'translate(-50%, -140%)', zIndex: 10000, pointerEvents: 'auto' }}
                    onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
                >
                    <TextToolbar
                        onFormattingChange={handleFormattingChange}
                        currentFormatting={formatting}
                        editorRef={editorRef}
                    />
                </Box>
            )}

            {/* Text Input - ContentEditable */}
            <Box
                sx={{
                    position: 'relative',
                    backgroundColor: 'transparent',
                    borderRadius: 2,
                    border: 'none',
                    boxShadow: 'none',
                    minWidth: 400,
                    maxWidth: 600,
                    mt: 1,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1,
                }}
            >
                {text.trim().length <= 0 && (
                    <Box
                        sx={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            pointerEvents: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                        }}
                    >
                        <img src={writeTextIcon} alt='write a text' />
                        <Typography
                            sx={{
                                color: 'rgba(0, 0, 0, 0.5)',
                                fontStyle: 'italic',
                                fontFamily: "Space Grotesk",
                                fontSize: '16px',
                            }}
                        >
                            Write a text
                        </Typography>
                    </Box>
                )}
                <Box
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning={true}
                    onInput={(e) => {
                        const textContent = (e.target as HTMLDivElement).innerText;
                        setText(textContent);
                    }}
                    onKeyDown={handleKeyDown}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    onClick={(e) => {
                        // Handle link clicks
                        const target = e.target as HTMLElement;
                        if (target.tagName === 'A') {
                            e.preventDefault();
                            e.stopPropagation();
                            const href = target.getAttribute('href');
                            if (href) {
                                window.open(href, '_blank', 'noopener,noreferrer');
                            }
                        }
                    }}
                    sx={{
                        ...getInputStyles(),
                        backgroundColor: 'transparent',
                        fontFamily: "Space Grotesk",
                        border: 'none',
                        boxShadow: 'none',
                        outline: 'none',
                        width: '100%',
                        minHeight: '24px',
                        cursor: 'text',
                        '& a': {
                            color: '#1976d2',
                            textDecoration: 'underline',
                            cursor: 'pointer',
                            '&:hover': {
                                color: '#1565c0',
                            }
                        },
                        '& span': {
                            '&[style*="background"]': {
                                display: 'inline',
                                '-webkit-background-clip': 'text',
                                '-webkit-text-fill-color': 'transparent',
                                'background-clip': 'text',
                            }
                        }
                    }}
                />
            </Box>
        </Box>
    );
};

export default TextTool;
export type { TextToolbarProps };
