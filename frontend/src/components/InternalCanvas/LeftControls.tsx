import React, { useEffect, useRef, useState } from 'react';
import { Box, Divider, IconButton, Paper, Tooltip, TooltipProps, Typography } from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import GridOnIcon from '@mui/icons-material/GridOn';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import DescriptionIcon from '@mui/icons-material/Description';
import RectangleIcon from '@mui/icons-material/Rectangle';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ChatIcon from '@mui/icons-material/Chat';
import HelpIcon from '@mui/icons-material/Help';
import BottomNavIconUrl from '../../assets/Bottom Nav Icons.svg';
import FileStack from '../../assets/sidebaricons/FilesStack.svg';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import UploadStack from '../../assets/sidebaricons/UploadStack.svg';
import SupportStack from '../../assets/sidebaricons/SupportStack.svg';
import TemplatesStack from '../../assets/sidebaricons/TemplateStack.svg';
import TextToolIcon from '../../assets/sidebaricons/TextToolStack.svg';
import ShapeToolIcon from '../../assets/sidebaricons/ShapeToolStack.svg'
import DiagramToolIcon from '../../assets/sidebaricons/DiagramToolStack.svg';
import CommentStack from '../../assets/sidebaricons/CommentStack.svg';
import AddMoreIcon from '../../assets/sidebaricons/AddMoreStack.svg';
import ToolsModal from './ToolsModal';
import ShapeToolDropdown from './ShapeToolDropdown';

interface InternalCanvasLeftControlsProps {
    onAddBlockClick: () => void;
    onAddStickyNote: (color?: string) => void;
    onAddUploadNode: () => void;
    onToggleCommentMode: () => void;
    onTextToolClick: () => void;
    onShapeToolClick: (shapeType: 'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line') => void;
    onMindMapToolClick: () => void;
    onToolSelect?: (toolId: string) => void;
    isCommentMode: boolean;
    togglePropmtBox: () => void;
    isLibraryOpen: boolean;
    isAssistantOpen: boolean;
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

const InternalCanvasLeftControls: React.FC<InternalCanvasLeftControlsProps> = ({
    onAddBlockClick, onAddStickyNote, onAddUploadNode, onToggleCommentMode, onTextToolClick, onShapeToolClick, onMindMapToolClick, onToolSelect, togglePropmtBox, isCommentMode, isLibraryOpen, isAssistantOpen
}) => {
    const [isStickyNotePaletteOpen, setIsStickyNotePaletteOpen] = useState(false);
    const [isToolsModalOpen, setIsToolsModalOpen] = useState(false);
    const [isShapeToolDropdownOpen, setIsShapeToolDropdownOpen] = useState(false);
    const [selectedShape, setSelectedShape] = useState('rectangle');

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
        onAddStickyNote(color);
    };

    const handleToolSelect = (toolId: string) => {
        console.log('Selected tool:', toolId);
        if (onToolSelect) {
            onToolSelect(toolId);
        }
    };

    const handleShapeSelect = (shapeType: string) => {
        console.log('Shape selected from dropdown:', shapeType);
        setSelectedShape(shapeType);
        console.log('Selected shape:', shapeType);
        onShapeToolClick(shapeType as 'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line');
    };

    // Handle keyboard shortcuts for shape tools
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Ignore shortcuts while typing in inputs, textareas, or contenteditable areas
            const target = event.target as HTMLElement | null;
            if (
                target instanceof HTMLInputElement ||
                target instanceof HTMLTextAreaElement ||
                (target && (target.isContentEditable || !!target.closest('[contenteditable="true"]')))
            ) {
                return;
            }

            // Require Alt/Option for shape tool shortcuts to avoid conflicts while typing
            if (!event.altKey) return;

            const { key, shiftKey } = event;

            switch (key.toLowerCase()) {
                case 'r':
                    event.preventDefault();
                    handleShapeSelect('rectangle');
                    break;
                case 'l':
                    event.preventDefault();
                    if (shiftKey) {
                        handleShapeSelect('arrow');
                    } else {
                        handleShapeSelect('line');
                    }
                    break;
                case 'o':
                    event.preventDefault();
                    handleShapeSelect('ellipse');
                    break;
                case 't':
                    event.preventDefault();
                    handleShapeSelect('triangle');
                    break;
                case 's':
                    event.preventDefault();
                    handleShapeSelect('star');
                    break;
                case 'c':
                    if (shiftKey) {
                        event.preventDefault();
                        handleShapeSelect('custom');
                    }
                    break;
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);


    return (
        <>
            <Paper
                elevation={3}
                sx={{
                    position: 'absolute',
                    top: 70,
                    left: isAssistantOpen && isLibraryOpen ? 364 : 20,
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
                        onClick={togglePropmtBox}
                    >
                        <img
                            src={BottomNavIconUrl}
                            alt="Nav Icon"
                            width="40"
                            height="40"
                        />
                    </IconButton>
                </AutoHideTooltip>
                <Divider flexItem sx={{ width: '100%', mt: 1, mb: 1 }} orientation="horizontal" />
                {/* Sticky Note Icon with Click-to-Open Palette */}
                <Box sx={{ position: 'relative' }}>
                    <AutoHideTooltip title="Templates">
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
                            aria-label="Templates"
                        >
                            <img
                                src={TemplatesStack}
                                alt="Vector Icon"
                                width="40"
                                height="40"
                            />
                        </IconButton>
                    </AutoHideTooltip>
                    <AutoHideTooltip title="Text Tool">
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
                            onClick={onTextToolClick}
                            aria-label="Text Tool"
                        >
                            <img
                                src={TextToolIcon}
                                alt="Vector Icon"
                                width="40"
                                height="40"
                            />
                        </IconButton>
                    </AutoHideTooltip>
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
                    <AutoHideTooltip title="Shape Tool">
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
                            onClick={() => {
                                console.log('Shape tool button clicked, current state:', isShapeToolDropdownOpen);
                                setIsShapeToolDropdownOpen(!isShapeToolDropdownOpen);
                            }}
                            aria-label="Shape Tool"
                        >
                            <img
                                src={ShapeToolIcon}
                                alt="Vector Icon"
                                width="40"
                                height="40"
                            />
                        </IconButton>
                    </AutoHideTooltip>
                    <AutoHideTooltip title="Mind Map / Diagram Tool">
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
                            onClick={onMindMapToolClick}
                            aria-label="Mind Map Tool"
                        >
                            <img
                                src={DiagramToolIcon}
                                alt="Vector Icon"
                                width="40"
                                height="40"
                            />
                        </IconButton>
                    </AutoHideTooltip>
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
                            onClick={() => onAddUploadNode()}
                        >
                            <img
                                src={UploadStack}
                                alt="Upload"
                                width="40"
                                height="40"
                            />
                        </IconButton>
                    </AutoHideTooltip>
                    <AutoHideTooltip title={isCommentMode ? "Exit Comment Mode" : "Add Comments"}>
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
                            onClick={onToggleCommentMode}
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
                            />
                        </IconButton>
                    </AutoHideTooltip>
                    <Divider flexItem sx={{ width: '100%', mt: 1, mb: 1 }} orientation="horizontal" />
                    <AutoHideTooltip title="Add More">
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
                            onClick={() => setIsToolsModalOpen(true)}
                            aria-label="Add More"
                        >
                            <img
                                src={AddMoreIcon}
                                alt="Vector Icon"
                                width="40"
                                height="40"
                            />
                        </IconButton>
                    </AutoHideTooltip>
                </Box>
            </Paper>

            {/* Tools Modal */}
            <ToolsModal
                open={isToolsModalOpen}
                onClose={() => setIsToolsModalOpen(false)}
                onToolSelect={handleToolSelect}
            />

            {/* Shape Tool Dropdown */}
            <ShapeToolDropdown
                open={isShapeToolDropdownOpen}
                onClose={() => setIsShapeToolDropdownOpen(false)}
                onShapeSelect={handleShapeSelect}
                selectedShape={selectedShape}
            />
        </>
        // <Box
        //     sx={{
        //         position: 'fixed',
        //         top: '80px',
        //         left: '16px',
        //         width: '64px',
        //         backgroundColor: '#fff',
        //         borderRadius: '12px',
        //         display: 'flex',
        //         flexDirection: 'column',
        //         alignItems: 'center',
        //         py: 2,
        //         gap: 1,
        //         boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        //         border: '1px solid rgba(0, 0, 0, 0.05)',
        //         zIndex: 999
        //     }}
        // >

        //     {tools.map((tool, index) => {
        //         const IconComponent = tool.icon;
        //         const isSelected = selectedTool === tool.id;
        //         const isMagicWand = tool.id === 'magic';

        //         return (
        //             <Tooltip key={tool.id} title={tool.tooltip} placement="right">
        //                 <IconButton
        //                     onClick={() => onToolSelect(tool.id)}
        //                     sx={{
        //                         width: '40px',
        //                         height: '40px',
        //                         borderRadius: '8px',
        //                         backgroundColor: isMagicWand
        //                             ? 'linear-gradient(135deg, #4cd2c7 0%, #8b5cf6 100%)'
        //                             : isSelected
        //                                 ? '#e3f2fd'
        //                                 : 'transparent',
        //                         color: isMagicWand
        //                             ? '#fff'
        //                             : isSelected
        //                                 ? '#1976d2'
        //                                 : '#666',
        //                         border: isSelected && !isMagicWand ? '1px solid #1976d2' : '1px solid transparent',
        //                         '&:hover': {
        //                             backgroundColor: isMagicWand
        //                                 ? 'linear-gradient(135deg, #4cd2c7 0%, #8b5cf6 100%)'
        //                                 : isSelected
        //                                     ? '#e3f2fd'
        //                                     : '#f5f5f5',
        //                             border: isSelected && !isMagicWand ? '1px solid #1976d2' : '1px solid #e0e0e0'
        //                         },
        //                         transition: 'all 0.2s ease-in-out'
        //                     }}
        //                 >
        //                     <IconComponent sx={{ fontSize: '20px' }} />
        //                 </IconButton>
        //             </Tooltip>
        //         );
        //     })}
        // </Box>
    );
};

export default InternalCanvasLeftControls;
