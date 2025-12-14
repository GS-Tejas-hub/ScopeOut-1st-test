import React, { useState, useRef, useEffect } from "react"
import { Box, Paper, IconButton, Tooltip, TooltipProps, Button, Typography, Divider } from '@mui/material';
import BottomNavIconUrl from '../../assets/Bottom Nav Icons.svg';
import AddMagicIcon from '../../assets/sidebaricons/AddMagicIcon.svg';
import FileStack from '../../assets/sidebaricons/FilesStack.svg';
import UploadStack from '../../assets/sidebaricons/UploadStack.svg';
import CommentStack from '../../assets/sidebaricons/CommentStack.svg';
import SupportStack from '../../assets/sidebaricons/SupportStack.svg';
import ClickAwayListener from '@mui/material/ClickAwayListener';

interface LeftControlsProps {
    onAddBlockClick: () => void;
    onAddStickyNote: (color?: string) => void;
    onAddUploadNode: () => void;
    togglePropmtBox: () => void;
    onAddComment?: () => void;
    onExitCommentMode?: () => void;
    isLibraryOpen: boolean;
    isAssistantOpen: boolean;
    isCommentMode?: boolean;
}

// AutoHideTooltip: opens on hover and automatically hides after `autoHideDuration` ms.
// This prevents the tooltip from blocking interaction with nearby controls.
type AutoHideTooltipProps = TooltipProps & { autoHideDuration?: number };

const AutoHideTooltip: React.FC<AutoHideTooltipProps> = ({ children, autoHideDuration = 1200, ...props }) => {
    const [open, setOpen] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) window.clearTimeout(timerRef.current);
        };
    }, []);

    const handleOpen = (event?: Event | React.SyntheticEvent) => {
        setOpen(true);
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setOpen(false), autoHideDuration);
        if (props.onOpen) props.onOpen(event as any);
    };

    const handleClose = (event?: Event | React.SyntheticEvent) => {
        setOpen(false);
        if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
        if (props.onClose) props.onClose(event as any);
    };

    const child = React.Children.only(children) as React.ReactElement;
    const existingMouseEnter = (child.props as any).onMouseEnter;
    const existingMouseLeave = (child.props as any).onMouseLeave;

    const clonedChild = React.cloneElement(child, {
        onMouseEnter: (e: React.MouseEvent) => {
            try { existingMouseEnter && existingMouseEnter(e); } catch { }
            handleOpen(e as any);
        },
        onMouseLeave: (e: React.MouseEvent) => {
            try { existingMouseLeave && existingMouseLeave(e); } catch { }
            handleClose(e as any);
        }
    } as any);

    // cast handlers to any to satisfy Tooltip prop types
    return (
        <Tooltip {...props} open={open} onOpen={handleOpen as any} onClose={handleClose as any}>
            {clonedChild}
        </Tooltip>
    );
};

const LeftControls: React.FC<LeftControlsProps> = ({ onAddBlockClick, onAddStickyNote, onAddUploadNode, togglePropmtBox, onAddComment, onExitCommentMode, isLibraryOpen, isAssistantOpen, isCommentMode = false }) => {
    const [isStickyNotePaletteOpen, setIsStickyNotePaletteOpen] = useState(false);

    const colors = [
        '#FBBF24', // yellow (Row 1, Left)
        '#F59E0B', // orange (Row 1, Right)
        '#93C5FD', // light blue (Row 2, Left)
        '#C4B5FD', // lavender/light purple (Row 2, Right)
        '#86EFAC', // teal/mint green (Row 3, Left)
        '#60A5FA', // medium blue (Row 3, Right)
        '#BEF264', // light green/lime (Row 4, Left)
        '#22C55E', // darker green (Row 4, Right)
        '#FFFFFF', // white/light gray (Row 5, Left)
        '#000000', // black (Row 5, Right)
    ];

    const handleColorSelect = (color: string) => {
        setIsStickyNotePaletteOpen(false);
        // Exit comment mode when selecting sticky note
        if (isCommentMode && onExitCommentMode) {
            onExitCommentMode();
        }
        onAddStickyNote(color);
    };

    const handleToolClick = (toolAction: () => void) => {
        // Exit comment mode when any other tool is clicked
        if (isCommentMode && onExitCommentMode) {
            onExitCommentMode();
        }
        toolAction();
    };

    return (
        <>
            {/* Magical Blocks Button - Separate floating component */}
            <Button
                onClick={() => handleToolClick(onAddBlockClick)}
                variant="contained"
                startIcon={<img
                    src={AddMagicIcon}
                    alt="Magic"
                    draggable={false}
                    style={{
                        width: 20,
                        height: 20,
                        pointerEvents: 'none',
                        userSelect: 'none'
                    }}
                />}
                sx={{
                    position: 'absolute',
                    top: 80,
                    left: isAssistantOpen && isLibraryOpen ? 364 : 16,
                    zIndex: 10,
                    backgroundColor: '#FFD54F',
                    color: '#000',
                    borderRadius: '20px',
                    border: '1px solid #191919',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    textTransform: 'none',
                    '&:hover': {
                        backgroundColor: '#FFCA28',
                    }
                }}
            >
                Add Magical Blocks
            </Button>

            {/* Left Control Panel - Separate floating component */}
            <Paper
                elevation={3}
                sx={{
                    position: 'absolute',
                    top: 140,
                    left: isAssistantOpen && isLibraryOpen ? 364 : 16,
                    zIndex: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '12px 8px',
                    borderRadius: 2,
                    width: '56px',
                    boxSizing: 'border-box',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                }}
            >
                <AutoHideTooltip title="Scopeout Assistant">
                    <IconButton
                        size="small"
                        sx={{
                            mb: 1,
                            padding: '2px',
                            margin: '2px',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                padding: '2px'
                            }
                        }}
                        onClick={() => handleToolClick(togglePropmtBox)}
                    >
                        <img
                            src={BottomNavIconUrl}
                            alt="Nav Icon"
                            width="40"
                            height="40"
                            draggable={false}
                            style={{
                                pointerEvents: 'none',
                                userSelect: 'none'
                            }}
                        />
                    </IconButton>
                </AutoHideTooltip>
                <Divider flexItem sx={{ width: '100%', mt: 1, mb: 1 }} orientation="horizontal" />

                {/* Sticky Note Icon with Click-to-Open Palette */}
                <Box sx={{ position: 'relative' }}>
                    <AutoHideTooltip title="Sticky Note">
                        <IconButton
                            size="small"
                            sx={{
                                padding: '2px',
                                margin: '2px',
                                '&:hover': {
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                    padding: '2px',
                                    borderRadius: '8px',
                                }
                            }}
                            onClick={() => setIsStickyNotePaletteOpen((open) => !open)}
                        >
                            <img
                                src={FileStack}
                                alt="Vector Icon"
                                width="40"
                                height="40"
                                draggable={false}
                                style={{
                                    pointerEvents: 'none',
                                    userSelect: 'none'
                                }}
                            />
                        </IconButton>
                    </AutoHideTooltip>

                    {/* Color Palette Panel (Click to open, click away to close) */}
                    {isStickyNotePaletteOpen && (
                        <ClickAwayListener onClickAway={() => setIsStickyNotePaletteOpen(false)}>
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: 65,
                                    top: -75,
                                    width: 127,
                                    bgcolor: 'white',
                                    borderRadius: 2,
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                    p: 1.5,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignContent: 'center',
                                    justifyContent: 'center',
                                    alignItems: '',
                                    gap: 1.5,
                                    zIndex: 1000,
                                }}
                            >
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(2, 1fr)',
                                        gap: 2
                                    }}
                                >
                                    {colors.map((color) => (
                                        <IconButton
                                            key={color}
                                            sx={{
                                                width: 42,
                                                height: 40,
                                                bgcolor: color,
                                                border: color === '#FFFFFF' ? '1px solid #e0e0e0' : '1.5px solid rgba(0,0,0,0.12)',
                                                transition: 'transform 0.15s, box-shadow 0.15s, border 0.15s',
                                                '&:hover': {
                                                    transform: 'scale(1.12)',
                                                    backgroundColor: color + ' !important',
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                                                    border: color === '#FFFFFF' ? '2.5px solid #e0e0e0' : '2.5px solid rgba(0,0,0,0.12)',
                                                    zIndex: 2,
                                                },
                                                borderRadius: 0,
                                                position: 'relative',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                            onClick={() => handleColorSelect(color)}
                                        >
                                            <Typography
                                                sx={{
                                                    fontSize: 12,
                                                    fontWeight: 400,
                                                    color: color !== '#000000' ? '#000' : '#fff',
                                                    position: 'absolute',
                                                    zIndex: 1
                                                }}
                                            >
                                                A
                                            </Typography>
                                            {/* {selectedColor === color && (
                                                <Check
                                                    sx={{
                                                        fontSize: 16,
                                                        color: color === '#FFFFFF' || color === '#FBBF24' || color === '#BEF264'
                                                            ? '#000'
                                                            : '#fff',
                                                        position: 'absolute',
                                                        top: 2,
                                                        right: 2,
                                                        zIndex: 2
                                                    }}
                                                />
                                            )} */}
                                        </IconButton>
                                    ))}
                                </Box>
                            </Box>
                        </ClickAwayListener>
                    )}
                </Box>
                <AutoHideTooltip title="Upload Files">
                    <IconButton
                        size="small"
                        sx={{
                            padding: '2px',
                            margin: '2px',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                padding: '2px',
                                borderRadius: '8px',
                            }
                        }}
                        onClick={() => handleToolClick(onAddUploadNode)}
                    >
                        <img
                            src={UploadStack}
                            alt="Upload"
                            width="40"
                            height="40"
                            draggable={false}
                            style={{
                                pointerEvents: 'none',
                                userSelect: 'none'
                            }}
                        />
                    </IconButton>
                </AutoHideTooltip>
                <AutoHideTooltip title={"Comments"}>
                    <IconButton
                        size="small"
                        onClick={onAddComment}
                        sx={{
                            padding: '2px',
                            margin: '2px',
                            borderRadius: '8px',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                padding: '2px',
                                borderRadius: '8px',
                            }
                        }}
                    >
                        <img
                            src={CommentStack}
                            alt="Comments"
                            width="36"
                            height="36"
                        />
                    </IconButton>
                </AutoHideTooltip>
                <AutoHideTooltip title="Support">
                    <IconButton
                        size="small"
                        sx={{
                            padding: '2px',
                            margin: '2px',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                padding: '2px',
                                borderRadius: '8px',
                            }
                        }}
                        onClick={() => { window.location.href = 'mailto:Design@reac8.com'; }}
                        aria-label="Contact support"
                    >
                        <img
                            src={SupportStack}
                            alt="Vector Icon"
                            width="40"
                            height="40"
                            draggable={false}
                            style={{
                                pointerEvents: 'none',
                                userSelect: 'none'
                            }}
                        />
                    </IconButton>
                </AutoHideTooltip>
            </Paper>
        </>
    );
};

export default LeftControls;