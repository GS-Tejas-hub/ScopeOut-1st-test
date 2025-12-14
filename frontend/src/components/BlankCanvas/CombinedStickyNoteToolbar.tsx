import React, { useState, useCallback } from 'react';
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
    ButtonBase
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
    Delete,
    ContentCopy,
    ContentCut,
    ContentPaste,
    Download,
    Comment,
    ArrowDropDown,
    Check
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

// Sticky note color palette
const NOTE_COLORS = [
    '#FBBF24', // yellow
    '#F59E0B', // orange
    '#93C5FD', // light blue
    '#C4B5FD', // purple
    '#86EFAC', // mint green
    '#60A5FA', // blue
    '#BEF264', // lime
    '#22C55E', // green
    '#FFFFFF', // white
    '#000000', // black
];

interface CombinedStickyNoteToolbarProps {
    selectedStickyNotes: Array<{
        id: string;
        data: any;
    }>;
    onBulkColorChange: (color: string) => void;
    onBulkFontFamilyChange: (fontFamily: string) => void;
    onBulkFontSizeChange: (fontSize: string) => void;
    onBulkFormattingChange: (format: 'bold' | 'italic' | 'underline' | 'strikethrough' | 'link') => void;
    onBulkListChange: (listType: 'bullet' | 'number' | 'none') => void;
    onBulkDelete: () => void;
    onBulkCopy: () => void;
    onBulkCut: () => void;
    onBulkPaste: () => void;
    onBulkDownload: () => void;
    onBulkComment: () => void;
    position?: { x: number; y: number };
    stickToOverlay?: boolean; // when true, toolbar is positioned by overlay container
}

const CombinedStickyNoteToolbar: React.FC<CombinedStickyNoteToolbarProps> = ({
    selectedStickyNotes,
    onBulkColorChange,
    onBulkFontFamilyChange,
    onBulkFontSizeChange,
    onBulkFormattingChange,
    onBulkListChange,
    onBulkDelete,
    onBulkCopy,
    onBulkCut,
    onBulkPaste,
    onBulkDownload,
    onBulkComment,
    position,
    stickToOverlay = false,
}) => {
    // Get the appropriate keyboard modifier based on OS
    const keyboardModifier = getKeyboardModifier();

    const [showColorPalette, setShowColorPalette] = useState(false);
    const [anchorElFont, setAnchorElFont] = useState<null | HTMLElement>(null);
    const [anchorElSize, setAnchorElSize] = useState<null | HTMLElement>(null);
    const [anchorElMore, setAnchorElMore] = useState<null | HTMLElement>(null);
    const [anchorElList, setAnchorElList] = useState<null | HTMLElement>(null);

    // Get common properties from selected notes
    const getCommonColor = () => {
        const colors = selectedStickyNotes.map(note => note.data?.color).filter(Boolean);
        const uniqueColors = [...new Set(colors)];
        return uniqueColors.length === 1 ? uniqueColors[0] : null;
    };

    const getMixedColors = () => {
        const colors = selectedStickyNotes.map(note => note.data?.color).filter(Boolean);
        const uniqueColors = [...new Set(colors)];
        if (uniqueColors.length === 0) return ['#FBBF24', '#F59E0B'];
        if (uniqueColors.length === 1) return [uniqueColors[0], uniqueColors[0]];
        return [uniqueColors[0], uniqueColors[1]];
    };

    // Normalize any stored value to the label key used by the menu ('Sans-serif' | 'Serif')
    const keyFromValue = (value: string | null | undefined): keyof typeof FONT_FAMILIES | null => {
        if (!value) return null;
        // If it's already a key, return it
        if (Object.prototype.hasOwnProperty.call(FONT_FAMILIES, value)) {
            return value as keyof typeof FONT_FAMILIES;
        }
        // Otherwise, map CSS font value back to key
        const entry = (Object.entries(FONT_FAMILIES) as Array<[keyof typeof FONT_FAMILIES, string]>).find(([, v]) => v === value);
        return entry ? entry[0] : null;
    };

    const getCommonFontFamily = () => {
        const keys = selectedStickyNotes
            .map(note => keyFromValue(note.data?.fontFamily))
            .filter(Boolean) as Array<keyof typeof FONT_FAMILIES>;
        if (keys.length === 0) return null;
        const unique = [...new Set(keys)];
        return unique.length === 1 ? unique[0] : null;
    };

    const getFontSizeLabel = (pxValue: string | null): string => {
        if (!pxValue) return 'Small'; // default

        switch (pxValue) {
            case '14px': return 'Small';
            case '16px': return 'Medium';
            case '18px': return 'Large';
            default: return pxValue; // For custom values, show the px value
        }
    };

    const getCommonFontSize = () => {
        const fontSizes = selectedStickyNotes.map(note => note.data?.fontSize);
        const uniqueFontSizes = [...new Set(fontSizes)];
        const commonSize = uniqueFontSizes.length === 1 ? uniqueFontSizes[0] : null;
        return getFontSizeLabel(commonSize);
    };

    const commonColor = getCommonColor();
    const commonFontFamily = getCommonFontFamily();
    const commonFontSize = getCommonFontSize();
    const [mixA, mixB] = getMixedColors();

    // Helper function to close all menus
    const closeAllMenus = () => {
        setShowColorPalette(false);
        setAnchorElFont(null);
        setAnchorElSize(null);
        setAnchorElMore(null);
        setAnchorElList(null);
    };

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
                onMouseDown={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); }}
                onPointerDown={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); }}
                onClick={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); onClick(); }}
                onPointerUp={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); }}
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

    return (
        <Box
            data-combined-toolbar
            onMouseDown={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); }}
            onPointerDown={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); }}
            onClick={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); }}
            onPointerUp={(e) => { e.stopPropagation(); (e as any).nativeEvent?.stopImmediatePropagation?.(); }}
            sx={{
                position: stickToOverlay ? 'absolute' : 'fixed',
                top: stickToOverlay ? undefined : position?.y,
                left: stickToOverlay ? undefined : position?.x,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: 0.5,
                bgcolor: '#fff',
                border: '1px solid #e0e0e0',
                borderRadius: '10px',
                background: '#FFF',
                zIndex: 2147483647,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                minWidth: 'fit-content',
                maxWidth: '90%',
                transform: 'translateX(-50%)',
                pointerEvents: 'auto',
            }}
        >

            {/* Color indicator */}
            <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                <Tooltip title="Change color">
                    <ButtonBase
                        onClick={() => setShowColorPalette((v) => !v)}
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
                                bgcolor: commonColor || '#FBBF24',
                                borderRadius: 1,
                                border: commonColor === '#FFFFFF' ? '1px solid #e0e0e0' : 'none',
                                position: 'relative'
                            }}
                        >
                            {!commonColor && (
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        background: `linear-gradient(45deg, ${mixA} 50%, ${mixB} 50%)`,
                                        borderRadius: 1,
                                    }}
                                />
                            )}
                        </Box>
                        <ArrowDropDown
                            fontSize="small"
                            sx={{
                                ml: 0.5,
                                color: '#888',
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
                                left: -86,
                                bottom: 'calc(100% + 22px)',
                                zIndex: 10,
                                p: 1,
                                borderRadius: 2,
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 1,
                                background: '#fff',
                            }}
                        >
                            {NOTE_COLORS.map((c) => (
                                <IconButton
                                    key={c}
                                    sx={{
                                        width: 28,
                                        height: 28,
                                        bgcolor: c,
                                        border: commonColor === c
                                            ? '2px solid #6366f1'
                                            : (c === '#FFFFFF' ? '1.5px solid #e0e0e0' : '1.5px solid rgba(0,0,0,0.12)'),
                                        transition: 'transform 0.15s, box-shadow 0.15s, border 0.15s',
                                        '&:hover': {
                                            transform: 'scale(1.12)',
                                            backgroundColor: c + ' !important',
                                            border: '2.5px solid #6366f1',
                                            zIndex: 2,
                                        },
                                        borderRadius: 1,
                                        position: 'relative',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                    onClick={() => {
                                        closeAllMenus();
                                        onBulkColorChange(c);
                                    }}
                                >
                                    {commonColor === c && (
                                        <Check
                                            sx={{
                                                fontSize: 16,
                                                color: c === '#FFFFFF' || c === '#FBBF24' || c === '#BEF264' || c === '#93C5FD' || c === '#C4B5FD' || c === "#86EFAC"
                                                    ? '#000'
                                                    : '#fff',
                                                position: 'absolute',
                                                zIndex: 2,
                                            }}
                                        />
                                    )}
                                </IconButton>
                            ))}
                        </Paper>
                    </ClickAwayListener>
                )}
            </Box>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            {/* Font Family Dropdown */}
            <Box>
                <IconButton
                    size="small"
                    onClick={(e) => setAnchorElFont(e.currentTarget)}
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
                    <Typography variant="body2" sx={{ mr: 0.5 }}>Aa</Typography>
                    <ArrowDropDown fontSize="small" />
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
                        const label = family === 'Sans-serif' ? 'Sans-serif' : 'Serif';
                        return (
                            <MenuItem
                                key={family}
                                selected={commonFontFamily === family}
                                onClick={() => {
                                    onBulkFontFamilyChange(family);
                                    closeAllMenus();
                                }}
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    minWidth: 180,
                                    gap: 2,
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                                    <span style={{ fontFamily: FONT_FAMILIES[family as keyof typeof FONT_FAMILIES], fontWeight: 500, fontSize: 18, marginRight: 12 }}>Aa</span>
                                    <span style={{ color: '#888', margin: '0 8px', fontWeight: 400, fontSize: 16 }}>-</span>
                                    <span style={{ fontFamily: FONT_FAMILIES[family as keyof typeof FONT_FAMILIES], fontWeight: 500, fontSize: 16, color: '#222' }}>{label}</span>
                                </Box>
                                {commonFontFamily === family && (
                                    <Check sx={{ color: '#7C3AED', fontSize: 20, ml: 2 }} />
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
                    onClick={(e) => setAnchorElSize(e.currentTarget)}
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
                    <Typography variant="body2" sx={{ mr: 0.5 }}>
                        {commonFontSize || 'Small'}
                    </Typography>
                    <ArrowDropDown fontSize="small" />
                </IconButton>
                <Menu
                    anchorEl={anchorElSize}
                    open={Boolean(anchorElSize)}
                    onClose={() => setAnchorElSize(null)}
                    onClick={(e) => e.stopPropagation()}
                    PaperProps={{ sx: { minWidth: 120, mt: 2.5 } }}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                >
                    {Object.keys(FONT_SIZES).map((size) => (
                        <MenuItem
                            key={size}
                            selected={commonFontSize === size}
                            onClick={() => {
                                onBulkFontSizeChange(FONT_SIZES[size as keyof typeof FONT_SIZES]);
                                closeAllMenus();
                            }}
                            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                            {size}
                            {commonFontSize === size && (
                                <Check sx={{ color: '#7C3AED', fontSize: 20 }} />
                            )}
                        </MenuItem>
                    ))}
                </Menu>
            </Box>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

            {/* Formatting buttons */}
            <FormattingButton
                title="Bold"
                selected={false}
                onClick={() => {
                    try { (window as any).__bulkFormatting = true; } catch { }
                    onBulkFormattingChange('bold');
                    setTimeout(() => { try { (window as any).__bulkFormatting = false; } catch { } }, 0);
                }}
                Icon={FormatBold}
            />
            <FormattingButton
                title="Italic"
                selected={false}
                onClick={() => {
                    try { (window as any).__bulkFormatting = true; } catch { }
                    onBulkFormattingChange('italic');
                    setTimeout(() => { try { (window as any).__bulkFormatting = false; } catch { } }, 0);
                }}
                Icon={FormatItalic}
            />
            <FormattingButton
                title="Strikethrough"
                selected={false}
                onClick={() => {
                    try { (window as any).__bulkFormatting = true; } catch { }
                    onBulkFormattingChange('strikethrough');
                    setTimeout(() => { try { (window as any).__bulkFormatting = false; } catch { } }, 0);
                }}
                Icon={StrikethroughS}
            />
            <FormattingButton
                title="Underline"
                selected={false}
                onClick={() => {
                    try { (window as any).__bulkFormatting = true; } catch { }
                    onBulkFormattingChange('underline');
                    setTimeout(() => { try { (window as any).__bulkFormatting = false; } catch { } }, 0);
                }}
                Icon={FormatUnderlined}
            />
            {/* <Tooltip title="Insert Link">
                <IconButton size="small" onClick={() => onBulkFormattingChange('link')} sx={{
                    borderRadius: '6px',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        borderRadius: "6px",
                        backgroundColor: '#F3F4F6',
                        transform: 'scale(1.05)',
                    },
                }}>
                    <Link fontSize="small" />
                </IconButton>
            </Tooltip> */}

            {/* List Dropdown */}
            <Tooltip title="List Options">
                <IconButton size="small" onClick={(e) => setAnchorElList(e.currentTarget)} sx={{
                    borderRadius: '6px',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        borderRadius: "6px",
                        backgroundColor: '#F3F4F6',
                        transform: 'scale(1.05)',
                    },
                }}>
                    <FormatListBulleted fontSize="small" />
                </IconButton>
            </Tooltip>
            <Menu
                anchorEl={anchorElList}
                open={Boolean(anchorElList)}
                onClose={() => setAnchorElList(null)}
                onClick={(e) => e.stopPropagation()}
                PaperProps={{ sx: { minWidth: 180, mt: 2.5 } }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            >
                <MenuItem onClick={() => { onBulkListChange('bullet'); closeAllMenus(); }}>
                    <FormatListBulleted fontSize="small" style={{ marginRight: 8 }} /> With Bullet
                </MenuItem>
                <MenuItem onClick={() => { onBulkListChange('number'); closeAllMenus(); }}>
                    <FormatListNumbered fontSize="small" style={{ marginRight: 8 }} /> With No. Bullet
                </MenuItem>
                <MenuItem onClick={() => { onBulkListChange('none'); closeAllMenus(); }}>
                    <span style={{ width: 24, display: 'inline-block', marginRight: 8 }}>—</span> No List
                </MenuItem>
            </Menu>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
            <Box sx={{ flexGrow: 1 }} />

            {/* More Options Menu */}
            <IconButton
                size="small"
                onClick={(e) => setAnchorElMore(e.currentTarget)}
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
                <MoreVert fontSize="small" />
            </IconButton>
            <Menu
                anchorEl={anchorElMore}
                open={Boolean(anchorElMore)}
                onClose={() => setAnchorElMore(null)}
                onClick={(e) => e.stopPropagation()}
                PaperProps={{ sx: { minWidth: 180, mt: -2, ml: 3 } }}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            >
                <MenuItem onClick={() => { try { onBulkCopy(); } finally { try { window.dispatchEvent(new CustomEvent('combinedToolbar:copy')); } catch { } setAnchorElMore(null); } }} sx={{ display: 'flex', justifyContent: 'space-between', minWidth: 180 }}>
                    <span>Copy</span>
                    <span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+C</span>
                </MenuItem>
                <MenuItem onClick={() => { try { onBulkCut(); } finally { try { window.dispatchEvent(new CustomEvent('combinedToolbar:cut')); } catch { } setAnchorElMore(null); } }} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Cut</span>
                    <span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+X</span>
                </MenuItem>
                <MenuItem onClick={() => { try { onBulkPaste(); } finally { try { window.dispatchEvent(new CustomEvent('combinedToolbar:paste')); } catch { } setAnchorElMore(null); } }} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Paste</span>
                    <span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+V</span>
                </MenuItem>
                <MenuItem onClick={() => { onBulkDelete(); setAnchorElMore(null); }} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Delete</span>
                    <span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>Delete</span>
                </MenuItem>
                <Divider />
                <MenuItem onClick={() => { onBulkDownload(); setAnchorElMore(null); }} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Download</span>
                    <span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+D</span>
                </MenuItem>
                <MenuItem onClick={() => { onBulkComment(); setAnchorElMore(null); }} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Add comment</span>
                    <span style={{ color: '#888', marginLeft: 16, fontSize: 13 }}>{keyboardModifier}+M</span>
                </MenuItem>
            </Menu>
        </Box>
    );
};

export default React.memo(CombinedStickyNoteToolbar, (prev, next) => {
    const prevIds = prev.selectedStickyNotes.map(s => s.id).join(',');
    const nextIds = next.selectedStickyNotes.map(s => s.id).join(',');
    const sameIds = prevIds === nextIds;

    // Also re-render if any relevant style changed (font family/size), otherwise the menu state can be stale
    const prevFamilies = prev.selectedStickyNotes.map(s => s.data?.fontFamily || '').join('|');
    const nextFamilies = next.selectedStickyNotes.map(s => s.data?.fontFamily || '').join('|');
    const prevSizes = prev.selectedStickyNotes.map(s => s.data?.fontSize || '').join('|');
    const nextSizes = next.selectedStickyNotes.map(s => s.data?.fontSize || '').join('|');
    const sameStyle = prevFamilies === nextFamilies && prevSizes === nextSizes;

    const prevPos = prev.position || { x: 0, y: 0 };
    const nextPos = next.position || { x: 0, y: 0 };
    const samePos = Math.abs(prevPos.x - nextPos.x) < 0.5 && Math.abs(prevPos.y - nextPos.y) < 0.5;

    // Re-render if stickToOverlay changes
    const sameStick = (prev as any).stickToOverlay === (next as any).stickToOverlay;

    return sameIds && sameStyle && samePos && sameStick;
});
