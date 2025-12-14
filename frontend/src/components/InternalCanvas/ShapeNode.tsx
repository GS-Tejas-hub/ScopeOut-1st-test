import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Box, Popover, Slider, Typography, Button, ButtonGroup } from '@mui/material';
import { VisibilityOff as EyeOffIcon } from '@mui/icons-material';
import { Handle, Position, NodeProps } from '@xyflow/react';
import ShapeToolbar from './ShapeToolbar';
import { ShapeTextToolbar } from './ShapeTextToolbar';
import { ArrowToolbar } from './ArrowToolbar';

export interface ShapeNodeData {
    id: string;
    shapeType: 'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line';
    width: number;
    height: number;
    fillColor: string;
    strokeColor: string;
    strokeWidth: number;
    strokeStyle: 'solid' | 'dashed' | 'none';
    text: string;
    textColor: string;
    fontSize: number;
    fontFamily: string;
    isFilled: boolean;
    isVisible?: boolean;
    // Text formatting properties
    textFormatting?: {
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
    onDelete: (id: string) => void;
    onUpdate: (id: string, data: Partial<ShapeNodeData>) => void;
    onDuplicate?: (id: string, data: ShapeNodeData, position: { x: number; y: number }) => void;
    [key: string]: unknown;
}

interface ShapeNodeProps extends NodeProps {
    data: ShapeNodeData;
    selected: boolean;
}

const ShapeNode: React.FC<ShapeNodeProps> = ({ data, selected, id, positionAbsoluteX, positionAbsoluteY }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [editingProperty, setEditingProperty] = useState<string | null>(null);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeHandle, setResizeHandle] = useState<string | null>(null);
    const [isToolbarInteracting, setIsToolbarInteracting] = useState(false);
    // Track initial mouse pos and starting size in SCREEN pixels (after zoom)
    const [initialSize, setInitialSize] = useState({ width: 0, height: 0 });
    const [initialMousePos, setInitialMousePos] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const editorRef = useRef<HTMLDivElement>(null);

    const {
        shapeType,
        width,
        height,
        fillColor,
        strokeColor,
        strokeWidth,
        strokeStyle,
        text,
        textColor,
        fontSize,
        fontFamily,
        isFilled = true,
        textFormatting = {
            color: '#000000',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '16px',
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            link: '',
            listType: 'none',
            textAlign: 'center',
        },
        onDelete,
        onUpdate
    } = data;

    // Utility: reliably place caret at end of a contentEditable element
    const placeCaretAtEnd = (el: HTMLElement) => {
        try {
            const range = document.createRange();
            range.selectNodeContents(el);
            range.collapse(false);
            const sel = window.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(range);
        } catch { }
    };

    // Handle text editing
    const handleTextEdit = useCallback(() => {
        setIsEditing(true);
        setTimeout(() => {
            // Focus text editor
            editorRef.current?.focus();

            // Apply current formatting to the contentEditable element
            const el = editorRef.current;
            if (el) {
                // Set the text content
                el.textContent = text || '';

                // Apply formatting styles
                el.style.color = textFormatting.color;
                el.style.fontSize = textFormatting.fontSize;
                el.style.fontFamily = textFormatting.fontFamily;
                el.style.fontWeight = textFormatting.bold ? 'bold' : 'normal';
                el.style.fontStyle = textFormatting.italic ? 'italic' : 'normal';
                el.style.textAlign = textFormatting.textAlign as any;

                // Handle text decoration
                const decorations: string[] = [];
                if (textFormatting.underline) decorations.push('underline');
                if (textFormatting.strikethrough) decorations.push('line-through');
                el.style.textDecoration = decorations.length > 0 ? decorations.join(' ') : 'none';

                // Handle list formatting - apply bullets/numbers to text content
                const currentText = el.textContent || '';
                const lines = currentText.split('\n');

                if (textFormatting.listType === 'bullet') {
                    // First remove any existing bullets/numbers, then add bullets
                    const cleanLines = lines.map(line => {
                        return line.replace(/^[•\d+\.\s]+/, '');
                    });
                    const bulletedLines = cleanLines.map(line => {
                        if (line.trim()) {
                            return '• ' + line;
                        }
                        return line;
                    });
                    el.textContent = bulletedLines.join('\n');
                } else if (textFormatting.listType === 'number') {
                    // First remove any existing bullets/numbers, then add numbers
                    const cleanLines = lines.map(line => {
                        return line.replace(/^[•\d+\.\s]+/, '');
                    });
                    const numberedLines = cleanLines.map((line, index) => {
                        if (line.trim()) {
                            return `${index + 1}. ${line}`;
                        }
                        return line;
                    });
                    el.textContent = numberedLines.join('\n');
                }

                // Place caret at end (immediately and on next frame to defeat browser resets)
                placeCaretAtEnd(el);
                requestAnimationFrame(() => placeCaretAtEnd(el));
                setTimeout(() => placeCaretAtEnd(el), 50);
            }
        }, 0);
    }, [text, textFormatting]);

    // Also ensure caret is at end whenever isEditing becomes true
    useEffect(() => {
        if (isEditing && editorRef.current) {
            editorRef.current.focus();
            placeCaretAtEnd(editorRef.current);
            requestAnimationFrame(() => editorRef.current && placeCaretAtEnd(editorRef.current));
        }
    }, [isEditing]);

    const handleTextChange = useCallback(() => {
        if (editorRef.current) {
            // Get the text content to avoid HTML issues
            const textContent = editorRef.current.textContent || '';
            onUpdate(id, { text: textContent });
        }
    }, [id, onUpdate]);

    const handleTextFormattingChange = useCallback((format: string, value: any) => {
        setIsToolbarInteracting(true);

        const updatedFormatting = { ...textFormatting, [format]: value };
        onUpdate(id, { textFormatting: updatedFormatting });

        // Apply formatting to the contentEditable element immediately
        if (editorRef.current && isEditing) {
            const element = editorRef.current;

            // Apply the specific formatting change
            switch (format) {
                case 'bold':
                    element.style.fontWeight = value ? 'bold' : 'normal';
                    break;
                case 'italic':
                    element.style.fontStyle = value ? 'italic' : 'normal';
                    break;
                case 'underline':
                    if (value) {
                        element.style.textDecoration = element.style.textDecoration.includes('underline')
                            ? element.style.textDecoration
                            : element.style.textDecoration + ' underline';
                    } else {
                        element.style.textDecoration = element.style.textDecoration.replace('underline', '').trim();
                    }
                    break;
                case 'strikethrough':
                    if (value) {
                        element.style.textDecoration = element.style.textDecoration.includes('line-through')
                            ? element.style.textDecoration
                            : element.style.textDecoration + ' line-through';
                    } else {
                        element.style.textDecoration = element.style.textDecoration.replace('line-through', '').trim();
                    }
                    break;
                case 'color':
                    element.style.color = value;
                    break;
                case 'fontFamily':
                    element.style.fontFamily = value;
                    break;
                case 'fontSize':
                    element.style.fontSize = value;
                    break;
                case 'textAlign':
                    element.style.textAlign = value;
                    break;
                case 'listType':
                    // Apply list formatting by modifying text content
                    const currentText = element.textContent || '';
                    const lines = currentText.split('\n');

                    if (value === 'bullet') {
                        // First remove any existing bullets/numbers, then add bullets
                        const cleanLines = lines.map(line => {
                            return line.replace(/^[•\d+\.\s]+/, '');
                        });
                        const bulletedLines = cleanLines.map(line => {
                            if (line.trim()) {
                                return '• ' + line;
                            }
                            return line;
                        });
                        element.textContent = bulletedLines.join('\n');
                    } else if (value === 'number') {
                        // First remove any existing bullets/numbers, then add numbers
                        const cleanLines = lines.map(line => {
                            return line.replace(/^[•\d+\.\s]+/, '');
                        });
                        const numberedLines = cleanLines.map((line, index) => {
                            if (line.trim()) {
                                return `${index + 1}. ${line}`;
                            }
                            return line;
                        });
                        element.textContent = numberedLines.join('\n');
                    } else {
                        // Remove bullets and numbers
                        const cleanLines = lines.map(line => {
                            return line.replace(/^[•\d+\.\s]+/, '');
                        });
                        element.textContent = cleanLines.join('\n');
                    }
                    break;
            }

            // Keep focus on the editor to prevent toolbar from hiding
            element.focus();
        }

        // Reset toolbar interacting state after a short delay
        setTimeout(() => {
            setIsToolbarInteracting(false);
        }, 200);
    }, [id, onUpdate, textFormatting, isEditing]);

    const handleTextBlur = useCallback((e: React.FocusEvent) => {
        // Check if the focus is moving to the toolbar
        const relatedTarget = e.relatedTarget as HTMLElement;
        if (relatedTarget && relatedTarget.closest('[data-toolbar="true"]')) {
            // Don't hide toolbar if focus is moving to toolbar
            return;
        }

        // Small delay to prevent immediate hiding
        setTimeout(() => {
            if (!isToolbarInteracting && !editorRef.current?.contains(document.activeElement)) {
                setIsEditing(false);
                handleTextChange();
            }
        }, 100);
    }, [handleTextChange, isToolbarInteracting]);

    const handleTextKeyDown = useCallback((event: React.KeyboardEvent) => {
        // Prevent global shortcuts while typing in shape text
        event.stopPropagation();

        if (event.key === 'Escape') {
            event.preventDefault();
            setIsEditing(false);
            editorRef.current?.blur();
        } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            setIsEditing(false);
            handleTextChange();
        } else if (event.key === 'Enter') {
            event.preventDefault();
            // Insert a plain text line break instead of HTML div
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                range.deleteContents();
                const textNode = document.createTextNode('\n');
                range.insertNode(textNode);
                // Set cursor position after the inserted line break
                range.setStartAfter(textNode);
                range.collapse(true);
                selection.removeAllRanges();
                selection.addRange(range);
            }
        }
    }, [handleTextChange]);

    // Handle resize functionality
    const handleResizeStart = useCallback((handle: string, event: React.MouseEvent) => {
        event.stopPropagation();
        // stop ReactFlow drag immediately
        // @ts-ignore
        if (event.nativeEvent && typeof (event.nativeEvent as any).stopImmediatePropagation === 'function') {
            // @ts-ignore
            (event.nativeEvent as any).stopImmediatePropagation();
        }
        event.preventDefault();
        // Clear any previous resize state from canvas tracking first
        try {
            const resizeEndEvent = new CustomEvent('stickyNoteResizeEnd', { detail: { nodeId: id } });
            window.dispatchEvent(resizeEndEvent);
        } catch { }

        setIsResizing(true);
        setResizeHandle(handle);

        // Measure actual on-screen size (accounts for zoom)
        const rect = containerRef.current?.getBoundingClientRect();
        const startWidth = rect?.width || width;
        const startHeight = rect?.height || height;
        setInitialSize({ width: startWidth, height: startHeight });
        setInitialMousePos({ x: event.clientX, y: event.clientY });

        // Notify canvas about resize start with starting dimensions and handle
        try {
            const resizeStartEvent = new CustomEvent('stickyNoteResizeStart', {
                detail: { nodeId: id, width: startWidth, height: startHeight, handle }
            });
            window.dispatchEvent(resizeStartEvent);
        } catch { }

        // Prevent node dragging during resize
        const nodeElement = event.currentTarget.closest('.react-flow__node');
        if (nodeElement) {
            nodeElement.setAttribute('data-resizing', 'true');
            nodeElement.classList.add('nodrag');
        }
    }, [width, height, id]);

    const handleResize = useCallback((event: MouseEvent) => {
        if (!isResizing || !resizeHandle) return;

        // Prevent default to stop any other mouse events
        event.preventDefault();
        event.stopPropagation();

        // Calculate the total distance moved from the initial position (screen px)
        const deltaX = event.clientX - initialMousePos.x;
        const deltaY = event.clientY - initialMousePos.y;

        const minSize = 50;
        let newWidthPx = initialSize.width;
        let newHeightPx = initialSize.height;

        switch (resizeHandle) {
            case 'se': // Southeast (bottom-right) - anchor top-left
                newWidthPx = Math.max(minSize, initialSize.width + deltaX);
                newHeightPx = Math.max(minSize, initialSize.height + deltaY);
                break;
            case 'sw': // Southwest (bottom-left) - anchor top-right
                newWidthPx = Math.max(minSize, initialSize.width - deltaX);
                newHeightPx = Math.max(minSize, initialSize.height + deltaY);
                break;
            case 'ne': // Northeast (top-right) - anchor bottom-left
                newWidthPx = Math.max(minSize, initialSize.width + deltaX);
                newHeightPx = Math.max(minSize, initialSize.height - deltaY);
                break;
            case 'nw': // Northwest (top-left) - anchor bottom-right
                newWidthPx = Math.max(minSize, initialSize.width - deltaX);
                newHeightPx = Math.max(minSize, initialSize.height - deltaY);
                break;
        }

        // Live visual feedback on the element itself to avoid any lag
        if (containerRef.current) {
            containerRef.current.style.width = `${newWidthPx}px`;
            containerRef.current.style.height = `${newHeightPx}px`;
        }

        // Dispatch resizing update; CanvasArea will convert px->flow and anchor the opposite corner
        try {
            const resizeEvent = new CustomEvent('stickyNoteResizing', {
                detail: { nodeId: id, width: newWidthPx, height: newHeightPx, handle: resizeHandle }
            });
            window.dispatchEvent(resizeEvent);
        } catch { }
    }, [isResizing, resizeHandle, initialSize, initialMousePos, id]);

    const handleResizeEnd = useCallback(() => {
        setIsResizing(false);
        setResizeHandle(null);

        // Re-enable node dragging
        const nodeElement = document.querySelector(`[data-id=\"${id}\"]`);
        if (nodeElement) {
            (nodeElement as HTMLElement).removeAttribute('data-resizing');
            (nodeElement as HTMLElement).classList.remove('nodrag');
        }

        // Clear inline styles - final size is in data now
        if (containerRef.current) {
            containerRef.current.style.width = '';
            containerRef.current.style.height = '';
        }

        // Notify end
        try {
            const resizeEndEvent = new CustomEvent('stickyNoteResizeEnd', { detail: { nodeId: id } });
            window.dispatchEvent(resizeEndEvent);
        } catch { }
    }, [id]);

    // Add visual feedback during resizing
    const getResizeCursor = useCallback(() => {
        if (!isResizing || !resizeHandle) return 'default';

        switch (resizeHandle) {
            case 'nw': return 'nw-resize';
            case 'ne': return 'ne-resize';
            case 'sw': return 'sw-resize';
            case 'se': return 'se-resize';
            default: return 'default';
        }
    }, [isResizing, resizeHandle]);

    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleResize);
            document.addEventListener('mouseup', handleResizeEnd);
            return () => {
                document.removeEventListener('mousemove', handleResize);
                document.removeEventListener('mouseup', handleResizeEnd);
            };
        }
    }, [isResizing, handleResize, handleResizeEnd]);


    const handleLineStyleChange = useCallback((style: 'solid' | 'dashed' | 'none') => {
        onUpdate(id, { strokeStyle: style });
    }, [id, onUpdate]);

    const handleStrokeWidthChange = useCallback((width: number) => {
        onUpdate(id, { strokeWidth: width });
    }, [id, onUpdate]);

    const handleFillColorChange = useCallback((color: string) => {
        onUpdate(id, { fillColor: color });
    }, [id, onUpdate]);

    const handleStrokeColorChange = useCallback((color: string) => {
        onUpdate(id, { strokeColor: color });
    }, [id, onUpdate]);

    const handleFillToggle = useCallback((filled: boolean) => {
        onUpdate(id, { isFilled: filled });
    }, [id, onUpdate]);

    const handleDuplicate = useCallback(() => {
        if (data.onDuplicate) {
            const pos = { x: positionAbsoluteX || 100, y: positionAbsoluteY || 100 };
            data.onDuplicate(id, data as any, pos);
        }
    }, [data, id, positionAbsoluteX, positionAbsoluteY]);

    const handleToggleVisibility = useCallback(() => {
        onUpdate(id, { isVisible: !(data.isVisible ?? true) });
    }, [id, onUpdate, data.isVisible]);

    const handleMoreOptions = useCallback(() => {
        // Placeholder for future menu
        // Intentionally empty
    }, []);

    const handleCut = useCallback(() => {
        // TODO: Implement cut functionality
        console.log('Cut shape:', id);
    }, [id]);

    const handlePaste = useCallback(() => {
        // TODO: Implement paste functionality
        console.log('Paste shape:', id);
    }, [id]);

    const handleDelete = useCallback(() => {
        onDelete(id);
    }, [id, onDelete]);

    const handleAddComment = useCallback(() => {
        // TODO: Implement add comment functionality
        console.log('Add comment to shape:', id);
    }, [id]);

    const handleWrapInSection = useCallback(() => {
        // TODO: Implement wrap in section functionality
        console.log('Wrap shape in section:', id);
    }, [id]);

    const handleCopyLink = useCallback(() => {
        // TODO: Implement copy link functionality
        console.log('Copy link to shape:', id);
    }, [id]);

    const handlePropertyClose = useCallback(() => {
        setEditingProperty(null);
        setAnchorEl(null);
    }, []);

    // Render shape based on type
    const renderShape = useCallback(() => {
        // Use identical stroke metrics and pixel-snapped paths for consistency across all shapes
        const sw = strokeWidth;
        const snap = (sw % 2 ? 0.5 : 0); // odd widths need 0.5px to land on pixel grid

        const baseProps = {
            fill: isFilled && fillColor !== 'transparent' ? (fillColor === 'gradient' ? 'url(#gradient)' : fillColor) : 'none',
            // Always show stroke (do not hide on selection) so shape stays visible during resize
            stroke: (strokeStyle !== 'none' ? strokeColor : 'none'),
            strokeWidth: sw,
            strokeDasharray: strokeStyle === 'dashed' ? '5,5' : 'none',
            strokeLinejoin: 'miter' as any,
            strokeLinecap: 'butt' as any,
            vectorEffect: 'non-scaling-stroke' as any,
            shapeRendering: 'crispEdges' as any,
        } as any;

        switch (shapeType) {
            case 'rectangle': {
                // Center the rectangle to match ellipse's centered positioning
                const offset = sw / 2;
                const x = offset + snap;
                const y = offset + snap;
                const w = Math.max(0, width - sw - snap * 2);
                const h = Math.max(0, height - sw - snap * 2);
                const d = `M${x},${y} H${x + w} V${y + h} H${x} Z`;
                return <path d={d} {...baseProps} />;
            }

            case 'ellipse':
                return <ellipse cx={width / 2} cy={height / 2} rx={(width - sw) / 2} ry={(height - sw) / 2} {...baseProps} />;

            case 'triangle': {
                // Center the triangle to match other shapes' centered positioning
                const offset = sw / 2;
                const ax = width / 2;
                const ay = offset + snap;
                const bx = offset + snap;
                const by = height - offset - snap;
                const cx = width - offset - snap;
                const cy = height - offset - snap;
                const d = `M${ax},${ay} L${bx},${by} L${cx},${cy} Z`;
                return <path d={d} {...baseProps} />;
            }

            case 'star': {
                const cx = width / 2, cy = height / 2;
                const R = Math.min(width, height) / 2 - sw / 2;
                const r = R * 0.4;
                const pts: string[] = [];
                for (let i = 0; i < 10; i++) {
                    const ang = (i * Math.PI) / 5 - Math.PI / 2;
                    const rad = i % 2 === 0 ? R : r;
                    pts.push(`${cx + rad * Math.cos(ang)},${cy + rad * Math.sin(ang)}`);
                }
                return <path d={`M${pts[0]} L${pts.slice(1).join(' ')} Z`} {...baseProps} />;
            }

            case 'arrow': {
                // Create a dotted line arrow: dotted shaft + solid arrowhead
                const centerY = height / 2;
                const shaftLength = width * 0.75; // Where shaft ends and arrowhead starts
                const arrowheadSize = width * 0.25; // Size of the arrowhead

                // Create the dotted shaft line
                const shaftLine = (
                    <line
                        x1={0}
                        y1={centerY}
                        x2={shaftLength}
                        y2={centerY}
                        stroke={strokeStyle !== 'none' ? strokeColor : 'none'}
                        strokeWidth={sw}
                        strokeDasharray="8,4"
                        strokeLinecap="round"
                    />
                );

                // Create the solid arrowhead
                const arrowhead = (
                    <path
                        d={`M ${shaftLength} ${centerY - arrowheadSize / 2} L ${width} ${centerY} L ${shaftLength} ${centerY + arrowheadSize / 2} Z`}
                        fill={strokeStyle !== 'none' ? strokeColor : 'none'}
                        stroke="none"
                    />
                );

                return (
                    <g>
                        {shaftLine}
                        {arrowhead}
                    </g>
                );
            }

            case 'line': {
                // Center the line to match other shapes' centered positioning
                const offset = sw / 2;
                const lineProps = {
                    ...baseProps,
                    ...(strokeStyle === 'dashed' && { strokeDasharray: '8,4' })
                };
                return <line x1={offset + snap} y1={height / 2} x2={width - offset - snap} y2={height / 2} {...lineProps} />;
            }

            default: {
                // Default to rectangle behavior with centered stroke
                const offset = sw / 2;
                const x = offset + snap;
                const y = offset + snap;
                const w = Math.max(0, width - sw - snap * 2);
                const h = Math.max(0, height - sw - snap * 2);
                const d = `M${x},${y} H${x + w} V${y + h} H${x} Z`;
                return <path d={d} {...baseProps} />;
            }
        }
    }, [shapeType, width, height, fillColor, strokeColor, strokeWidth, strokeStyle, isFilled, selected]);

    // Color palette for quick selection
    const colorPalette = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
        '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
        '#F8C471', '#82E0AA', '#F1948A', '#85C1E9', '#D7DBDD',
        '#000000', '#FFFFFF'
    ];

    const borderStyles = [
        { value: 'solid', label: 'Solid' },
        { value: 'dashed', label: 'Dashed' },
        { value: 'none', label: 'None' }
    ];

    return (
        <Box
            ref={containerRef}
            sx={{
                position: 'relative',
                width: width,
                height: height,
                minWidth: 50,
                minHeight: 50,
                cursor: isResizing ? getResizeCursor() : 'pointer',
                transition: isResizing ? 'none' : 'all 0.2s ease',
                pointerEvents: 'auto',
                // Don't reduce opacity of the entire container - only the shape content
                // Add green outline when selected
                outline: selected ? '2px solid #5DCCBF' : 'none',
                outlineOffset: 0,
            }}
        >
            {/* SVG Shape */}
            <svg
                width={width}
                height={height}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    zIndex: 1,
                    opacity: data.isVisible === false ? 0.35 : 1,
                }}
            >
                <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0.03%" stopColor="#FF0000" />
                        <stop offset="48.96%" stopColor="#FEFFFE" />
                        <stop offset="99.97%" stopColor="#00FFFF" />
                    </linearGradient>
                </defs>
                {renderShape()}
            </svg>

            {/* Text Content (always render so we can show a placeholder and allow click-to-edit) */}
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 2,
                    width: '90%',
                    textAlign: 'center',
                    pointerEvents: 'auto',
                    opacity: data.isVisible === false ? 0.35 : 1,
                    color: (() => {
                        // Determine text color based on background color
                        const isDarkColor = fillColor === '#000000' || fillColor === '#757575' || fillColor === '#616161' || fillColor === '#603AB3' || fillColor === '#C13D98';
                        return isDarkColor ? '#fff' : '#000';
                    })(),
                    fontSize: fontSize,
                    fontFamily: fontFamily,
                    wordWrap: 'break-word',
                    overflow: 'hidden'
                }}
            >
                {isEditing ? (
                    <Box
                        ref={editorRef}
                        className="nodrag nopan"
                        contentEditable
                        suppressContentEditableWarning
                        onInput={handleTextChange}
                        onBlur={handleTextBlur}
                        onKeyDown={handleTextKeyDown}
                        onPaste={(e) => {
                            e.preventDefault();
                            // Insert plain text only
                            const text = e.clipboardData.getData('text/plain');
                            document.execCommand('insertText', false, text);
                        }}
                        sx={{
                            outline: 'none',
                            backgroundColor: 'transparent',
                            borderRadius: 1,
                            px: 1,
                            maxHeight: '70%',
                            overflowY: 'auto',
                            whiteSpace: 'pre-wrap',
                            wordWrap: 'break-word'
                        }}
                        style={{
                            color: textFormatting.color,
                            fontSize: textFormatting.fontSize,
                            fontFamily: textFormatting.fontFamily,
                            fontWeight: textFormatting.bold ? 'bold' : 'normal',
                            fontStyle: textFormatting.italic ? 'italic' : 'normal',
                            textAlign: textFormatting.textAlign as any,
                            textDecoration: [
                                textFormatting.underline ? 'underline' : '',
                                textFormatting.strikethrough ? 'line-through' : '',
                            ].filter(Boolean).join(' ') || 'none',
                        }}
                    />
                ) : (
                    <Box
                        className="nodrag nopan"
                        onClick={(e) => { e.stopPropagation(); handleTextEdit(); }}
                        onMouseDown={(e) => { e.stopPropagation(); }}
                        sx={{
                            cursor: 'text',
                            minHeight: fontSize,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: text && text.trim() !== '' ? textFormatting.color : textFormatting.color,
                            fontSize: textFormatting.fontSize,
                            fontFamily: textFormatting.fontFamily,
                            fontWeight: textFormatting.bold ? 'bold' : 'normal',
                            fontStyle: textFormatting.italic ? 'italic' : 'normal',
                            textAlign: textFormatting.textAlign as any,
                            textDecoration: [
                                textFormatting.underline ? 'underline' : '',
                                textFormatting.strikethrough ? 'line-through' : '',
                            ].filter(Boolean).join(' ') || 'none',
                            userSelect: 'none'
                        }}
                        dangerouslySetInnerHTML={{
                            __html: (text && text.trim() !== '') ? text : 'Add text'
                        }}
                    >
                    </Box>
                )}
            </Box>

            {/* Visibility Overlay - Show large crossed-out eye when hidden */}
            {data.isVisible === false && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        height: '100%',
                        pointerEvents: 'none',
                        backgroundColor: '#f5f5f5',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: Math.min(width, height) * 0.4, // 40% of the smaller dimension
                            height: Math.min(width, height) * 0.4,
                            backgroundColor: '#f5f5f5',
                            borderRadius: '50%',
                        }}
                    >
                        <EyeOffIcon
                            sx={{
                                fontSize: Math.min(width, height) * 0.25, // 25% of the smaller dimension
                                color: '#D2D5D9',
                            }}
                        />
                    </Box>
                </Box>
            )}

            {/* Connection Handles */}
            <Handle
                type="target"
                position={Position.Top}
                id="top"
                style={{
                    background: selected ? '#22C55E' : '#000',
                    width: 8,
                    height: 8,
                    border: '2px solid white',
                    top: -4,
                }}
            />
            <Handle
                type="target"
                position={Position.Right}
                id="right"
                style={{
                    background: selected ? '#22C55E' : '#000',
                    width: 8,
                    height: 8,
                    border: '2px solid white',
                    right: -4,
                }}
            />
            <Handle
                type="source"
                position={Position.Bottom}
                id="bottom"
                style={{
                    background: selected ? '#22C55E' : '#000',
                    width: 8,
                    height: 8,
                    border: '2px solid white',
                    bottom: -4,
                }}
            />
            <Handle
                type="source"
                position={Position.Left}
                id="left"
                style={{
                    background: selected ? '#22C55E' : '#000',
                    width: 8,
                    height: 8,
                    border: '2px solid white',
                    left: -4,
                }}
            />

            {/* Resize Handles */}
            {selected && (
                <>
                    {/* Corner resize handles - Square shape */}
                    <Box
                        data-resize-handle="nw"
                        className="nodrag nopan"
                        sx={{
                            position: 'absolute',
                            top: -6,
                            left: -6,
                            width: 12,
                            height: 12,
                            backgroundColor: '#FFFFFF',
                            border: '2px solid #5DCCBF',
                            borderRadius: '2px',
                            cursor: 'nw-resize',
                            zIndex: 20,
                            pointerEvents: 'auto',
                            transition: 'none',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                            '&:hover': {
                                backgroundColor: '#FFFFFF',
                                transform: 'scale(1)',
                                boxShadow: 'none',
                            }
                        }}
                        onMouseDown={(e) => {
                            // strong stop so ReactFlow doesn't start dragging
                            // @ts-ignore
                            if (e.nativeEvent && typeof (e.nativeEvent as any).stopImmediatePropagation === 'function') {
                                // @ts-ignore
                                (e.nativeEvent as any).stopImmediatePropagation();
                            }
                            handleResizeStart('nw', e);
                        }}
                    />
                    <Box
                        data-resize-handle="ne"
                        className="nodrag nopan"
                        sx={{
                            position: 'absolute',
                            top: -6,
                            right: -6,
                            width: 12,
                            height: 12,
                            backgroundColor: '#FFFFFF',
                            border: '2px solid #5DCCBF',
                            borderRadius: '2px',
                            cursor: 'ne-resize',
                            zIndex: 20,
                            pointerEvents: 'auto',
                            transition: 'none',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                            '&:hover': {
                                backgroundColor: '#FFFFFF',
                                transform: 'scale(1)',
                                boxShadow: 'none',
                            }
                        }}
                        onMouseDown={(e) => {
                            // @ts-ignore
                            if (e.nativeEvent && typeof (e.nativeEvent as any).stopImmediatePropagation === 'function') {
                                // @ts-ignore
                                (e.nativeEvent as any).stopImmediatePropagation();
                            }
                            handleResizeStart('ne', e);
                        }}
                    />
                    <Box
                        data-resize-handle="sw"
                        className="nodrag nopan"
                        sx={{
                            position: 'absolute',
                            bottom: -6,
                            left: -6,
                            width: 12,
                            height: 12,
                            backgroundColor: '#FFFFFF',
                            border: '2px solid #5DCCBF',
                            borderRadius: '2px',
                            cursor: 'sw-resize',
                            zIndex: 20,
                            pointerEvents: 'auto',
                            transition: 'none',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                            '&:hover': {
                                backgroundColor: '#FFFFFF',
                                transform: 'scale(1)',
                                boxShadow: 'none',
                            }
                        }}
                        onMouseDown={(e) => {
                            // @ts-ignore
                            if (e.nativeEvent && typeof (e.nativeEvent as any).stopImmediatePropagation === 'function') {
                                // @ts-ignore
                                (e.nativeEvent as any).stopImmediatePropagation();
                            }
                            handleResizeStart('sw', e);
                        }}
                    />
                    <Box
                        data-resize-handle="se"
                        className="nodrag nopan"
                        sx={{
                            position: 'absolute',
                            bottom: -6,
                            right: -6,
                            width: 12,
                            height: 12,
                            backgroundColor: '#FFFFFF',
                            border: '2px solid #5DCCBF',
                            borderRadius: '2px',
                            cursor: 'se-resize',
                            zIndex: 20,
                            pointerEvents: 'auto',
                            transition: 'none',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                            '&:hover': {
                                backgroundColor: '#FFFFFF',
                                transform: 'scale(1)',
                                boxShadow: 'none',
                            }
                        }}
                        onMouseDown={(e) => {
                            // @ts-ignore
                            if (e.nativeEvent && typeof (e.nativeEvent as any).stopImmediatePropagation === 'function') {
                                // @ts-ignore
                                (e.nativeEvent as any).stopImmediatePropagation();
                            }
                            handleResizeStart('se', e);
                        }}
                    />
                </>
            )}

            {/* Resize Indicator */}
            {isResizing && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: -30,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        zIndex: 30,
                        pointerEvents: 'none',
                        whiteSpace: 'nowrap'
                    }}
                >
                    {Math.round(width)} × {Math.round(height)}
                </Box>
            )}

            {/* Shape Toolbar (compact) - Hide when editing text or when arrow is selected */}
            <ShapeToolbar
                isVisible={selected && !isResizing && !isEditing && shapeType !== 'arrow'}
                position={{ x: width / 2, y: 0 }}
                onLineStyleChange={handleLineStyleChange}
                onStrokeWidthChange={handleStrokeWidthChange}
                onStrokeColorChange={handleStrokeColorChange}
                onFillColorChange={handleFillColorChange}
                onFillToggle={handleFillToggle}
                onToggleVisibility={handleToggleVisibility}
                onMoreOptions={handleMoreOptions}
                onCopy={handleDuplicate}
                onCut={handleCut}
                onPaste={handlePaste}
                onDelete={handleDelete}
                onAddComment={handleAddComment}
                onWrapInSection={handleWrapInSection}
                onCopyLink={handleCopyLink}
                currentLineStyle={strokeStyle}
                currentStrokeWidth={strokeWidth}
                currentStrokeColor={strokeColor}
                currentFillColor={fillColor}
                isFilled={isFilled}
                isShapeVisible={data.isVisible ?? true}
            />

            {/* Text Toolbar - Show when editing text, same position as shape toolbar */}
            <ShapeTextToolbar
                isVisible={isEditing}
                position={{ x: width / 2, y: 0 }}
                onFormattingChange={handleTextFormattingChange}
                currentFormatting={textFormatting}
            />

            {/* Arrow Toolbar - Show only for arrow shapes when selected */}
            <ArrowToolbar
                isVisible={selected && !isResizing && !isEditing && shapeType === 'arrow'}
                position={{ x: width / 2, y: 0 }}
                currentColor={strokeColor}
                currentLineStyle={strokeStyle}
                onColorChange={handleStrokeColorChange}
                onLineStyleChange={handleLineStyleChange}
                onTextToolClick={() => setIsEditing(true)}
                onMoreOptionsClick={handleMoreOptions}
            />

            {/* Property Editing Popover */}
            <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={handlePropertyClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
            >
                <Box sx={{ p: 2, minWidth: 200 }}>
                    {editingProperty === 'fill' && (
                        <>
                            <Typography variant="subtitle2" gutterBottom>
                                Fill Color
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                                {colorPalette.map((color) => (
                                    <Box
                                        key={color}
                                        onClick={() => {
                                            onUpdate(id, { fillColor: color });
                                            handlePropertyClose();
                                        }}
                                        sx={{
                                            width: 24,
                                            height: 24,
                                            backgroundColor: color,
                                            border: fillColor === color ? '1px solid #1976d2' : '1px solid #ccc',
                                            borderRadius: 1,
                                            cursor: 'pointer',
                                            '&:hover': {
                                                transform: 'scale(1.1)',
                                            }
                                        }}
                                    />
                                ))}
                            </Box>
                            <Typography variant="subtitle2" gutterBottom>
                                Text Color
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {colorPalette.map((color) => (
                                    <Box
                                        key={color}
                                        onClick={() => {
                                            onUpdate(id, { textColor: color });
                                            handlePropertyClose();
                                        }}
                                        sx={{
                                            width: 24,
                                            height: 24,
                                            backgroundColor: color,
                                            border: textColor === color ? '1px solid #1976d2' : '1px solid #ccc',
                                            borderRadius: 1,
                                            cursor: 'pointer',
                                            '&:hover': {
                                                transform: 'scale(1.1)',
                                            }
                                        }}
                                    />
                                ))}
                            </Box>
                        </>
                    )}

                    {editingProperty === 'border' && (
                        <>
                            <Typography variant="subtitle2" gutterBottom>
                                Border Style
                            </Typography>
                            <ButtonGroup size="small" fullWidth>
                                {borderStyles.map((style) => (
                                    <Button
                                        key={style.value}
                                        variant={strokeStyle === style.value ? 'contained' : 'outlined'}
                                        onClick={() => {
                                            onUpdate(id, { strokeStyle: style.value as any });
                                            handlePropertyClose();
                                        }}
                                    >
                                        {style.label}
                                    </Button>
                                ))}
                            </ButtonGroup>

                            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                                Border Color
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                                {colorPalette.map((color) => (
                                    <Box
                                        key={color}
                                        onClick={() => {
                                            onUpdate(id, { strokeColor: color });
                                            handlePropertyClose();
                                        }}
                                        sx={{
                                            width: 24,
                                            height: 24,
                                            backgroundColor: color,
                                            border: strokeColor === color ? '1px solid #1976d2' : '1px solid #ccc',
                                            borderRadius: 1,
                                            cursor: 'pointer',
                                            '&:hover': {
                                                transform: 'scale(1.1)',
                                            }
                                        }}
                                    />
                                ))}
                            </Box>

                            <Typography variant="subtitle2" gutterBottom>
                                Border Width
                            </Typography>
                            <Slider
                                value={strokeWidth}
                                onChange={(_, value) => onUpdate(id, { strokeWidth: value as number })}
                                min={0}
                                max={10}
                                step={1}
                                marks
                                valueLabelDisplay="auto"
                            />
                        </>
                    )}
                </Box>
            </Popover>
        </Box>
    );
};

export default ShapeNode;
