import React, { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Box, Typography } from '@mui/material';
import NodeConnectorButton from './NodeConnectorButton';
import MindMapToolbar from './MindMapToolbar';

/**
 * MindMapNodeData Interface
 * 
 * Defines the data structure for a mind map node
 */
export interface MindMapNodeData {
    label: string;
    onCreateNode?: (parentId: string, direction: 'top' | 'right' | 'bottom' | 'left') => void;
    edges?: any[];
}

/**
 * MindMapNodeProps Interface
 * 
 * Extends React Flow's NodeProps with our custom data type
 */
interface MindMapNodeProps extends NodeProps {
    data: MindMapNodeData & Record<string, unknown>;
}

/**
 * MindMapNode Component
 * 
 * Custom resizable node for mind maps with the following features:
 * - Resizable using NodeResizer
 * - Four directional connector buttons (top, right, bottom, left)
 * - Node toolbar that appears on selection
 * - Handles for connecting edges
 * - Hides connector buttons for directions that already have connections
 * 
 * @param id - Unique node identifier
 * @param data - Node data containing label and callbacks
 * @param selected - Whether the node is currently selected
 */
const MindMapNode: React.FC<MindMapNodeProps> = ({ id, data, selected = false }) => {
    /**
     * Get connected directions for this node
     * Returns a Set of directions that already have outgoing edges
     * This is used to hide connector buttons for connected directions
     */
    const getConnectedDirections = useMemo(() => {
        if (!data.edges) return new Set<string>();
        
        const connected = new Set<string>();
        data.edges.forEach((edge: any) => {
            if (edge.source === id && edge.sourceHandle) {
                connected.add(edge.sourceHandle);
            }
        });
        return connected;
    }, [data.edges, id]);

    /**
     * Handle connector button click
     * Triggers the onCreateNode callback with the node ID and direction
     */
    const handleConnectorClick = (direction: 'top' | 'right' | 'bottom' | 'left') => {
        if (data.onCreateNode) {
            data.onCreateNode(id, direction);
        }
    };

    // ===== ShapeNode-like resizing (no NodeResizer) =====
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeHandle, setResizeHandle] = useState<string | null>(null);
    const [initialSize, setInitialSize] = useState({ width: 0, height: 0 });
    const [initialMousePos, setInitialMousePos] = useState({ x: 0, y: 0 });
  const width = Math.max(120, Number((data as any).width) || 200);
  const height = Math.max(40, Number((data as any).height) || 60);
  // Inline editing refs and helpers
  const editorRef = useRef<HTMLDivElement | null>(null);
  const isRoot = !((data as any)?.parentId);
  const displayLabel = useMemo(
    () => String(((data as any)?.label ?? (isRoot ? 'Central Idea' : 'New Node'))),
    [data, isRoot]
  );
  const [formatState, setFormatState] = useState({ bold: false, underline: false, strike: false });
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const handler = () => {
      // Only update if selection is within our editor
      const sel = document.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const anchorNode = sel.anchorNode as Node | null;
      if (!anchorNode) return;
      const within = el.contains(anchorNode instanceof Element ? anchorNode : anchorNode.parentElement);
      if (!within) return;
      try {
        setFormatState({
          bold: !!document.queryCommandState('bold'),
          underline: !!document.queryCommandState('underline'),
          strike: !!document.queryCommandState('strikeThrough'),
        });
      } catch {}
    };
    document.addEventListener('selectionchange', handler);
    return () => document.removeEventListener('selectionchange', handler);
  }, []);
  const commitLabel = useCallback(() => {
    const html = (editorRef.current?.innerHTML || '').trim();
    if ((data as any)?.onLabelChange) {
      try { (data as any).onLabelChange(id, html); } catch {}
    }
    if ((data as any)?.onUpdateNode) {
      try { (data as any).onUpdateNode(id, { label: html }); } catch {}
    } else {
      try { window.dispatchEvent(new CustomEvent('mindMap:updateNodeData', { detail: { id, patch: { label: html } } })); } catch {}
    }
  }, [data, id]);
  const MAX_W = 360;
  const autoSize = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const desiredW = Math.max(120, el.scrollWidth + 32);
    const desiredH = Math.max(40, el.scrollHeight + 24);
    const nextW = Math.min(MAX_W, desiredW);
    const nextH = desiredH; // height will grow to fit wrapped lines
    if ((data as any)?.onAutoSize) {
      try { (data as any).onAutoSize(id, nextW, nextH); } catch {}
    }
  }, [data, id]);

  const handleInput = useCallback(() => {
    const html = (editorRef.current?.innerHTML || '').trim();
    if ((data as any)?.onLabelChange) {
      try { (data as any).onLabelChange(id, html); } catch {}
    }
    autoSize();
  }, [data, id, autoSize]);

  // Keep editor content in sync when not focused; avoid DOM resets while typing
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (document.activeElement !== el) {
      if (el.innerHTML !== displayLabel) {
        el.innerHTML = displayLabel as any;
      }
    }
  }, [displayLabel]);

    const handleResizeStart = useCallback((handle: string, event: React.MouseEvent) => {
        event.stopPropagation();
        // @ts-ignore
        if (event.nativeEvent && typeof (event.nativeEvent as any).stopImmediatePropagation === 'function') {
            // @ts-ignore
            (event.nativeEvent as any).stopImmediatePropagation();
        }
        event.preventDefault();
        setIsResizing(true);
        setResizeHandle(handle);
        const rect = containerRef.current?.getBoundingClientRect();
        const startWidth = rect?.width || width;
        const startHeight = rect?.height || height;
        setInitialSize({ width: startWidth, height: startHeight });
        setInitialMousePos({ x: event.clientX, y: event.clientY });
        try { window.dispatchEvent(new CustomEvent('stickyNoteResizeStart', { detail: { nodeId: id, width: startWidth, height: startHeight, handle } })); } catch {}
        const nodeEl = event.currentTarget.closest('.react-flow__node');
        if (nodeEl) {
            (nodeEl as HTMLElement).setAttribute('data-resizing', 'true');
            nodeEl.classList.add('nodrag');
        }
    }, [id, width, height]);

    const handleResize = useCallback((event: MouseEvent) => {
        if (!isResizing || !resizeHandle) return;
        event.preventDefault();
        event.stopPropagation();
        const deltaX = event.clientX - initialMousePos.x;
        const deltaY = event.clientY - initialMousePos.y;
        const minSize = 60;
        let newW = initialSize.width;
        let newH = initialSize.height;
        switch (resizeHandle) {
            case 'se': newW = Math.max(minSize, initialSize.width + deltaX); newH = Math.max(minSize, initialSize.height + deltaY); break;
            case 'sw': newW = Math.max(minSize, initialSize.width - deltaX); newH = Math.max(minSize, initialSize.height + deltaY); break;
            case 'ne': newW = Math.max(minSize, initialSize.width + deltaX); newH = Math.max(minSize, initialSize.height - deltaY); break;
            case 'nw': newW = Math.max(minSize, initialSize.width - deltaX); newH = Math.max(minSize, initialSize.height - deltaY); break;
        }
        if (containerRef.current) {
            containerRef.current.style.width = `${newW}px`;
            containerRef.current.style.height = `${newH}px`;
        }
        try { window.dispatchEvent(new CustomEvent('stickyNoteResizing', { detail: { nodeId: id, width: newW, height: newH, handle: resizeHandle } })); } catch {}
    }, [isResizing, resizeHandle, initialMousePos, initialSize, id]);

    const handleResizeEnd = useCallback(() => {
        setIsResizing(false);
        setResizeHandle(null);
        const nodeEl = document.querySelector(`[data-id="${id}"]`);
        if (nodeEl) {
            (nodeEl as HTMLElement).removeAttribute('data-resizing');
            (nodeEl as HTMLElement).classList.remove('nodrag');
        }
        if (containerRef.current) {
            containerRef.current.style.width = '';
            containerRef.current.style.height = '';
        }
        try { window.dispatchEvent(new CustomEvent('stickyNoteResizeEnd', { detail: { nodeId: id } })); } catch {}
    }, [id]);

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

    return (
        <>
            {/* Node Content Container */}
            <Box
                ref={containerRef}
                sx={{
                    position: 'relative',
                    width,
                    height,
                    minWidth: 120,
                    minHeight: 44,
                    padding: '5px 5px',
                    background: ((data as any)?.bgColor === 'gradient')
                        ? 'linear-gradient(180.04deg, #FF0000 0.03%, #FEFFFE 48.96%, #00FFFF 99.97%)'
                        : String((data as any)?.bgColor ?? 'white'),
                    border: `2px solid ${selected ? '#2B776E' : '#e0e0e0'}`,
                    borderRadius: '50px',
                    boxShadow: selected
                        ? '0 4px 12px rgba(43, 119, 110, 0.2)'
                        : '0 2px 4px rgba(0, 0, 0, 0.1)',
                    transition: isResizing ? 'none' : 'all 0.2s ease-in-out',
                }}
            >
                {/* Inline editable label */}
        <Box
                    ref={editorRef}
                    className="nodrag nopan"
                    contentEditable
                    suppressContentEditableWarning
                    spellCheck={false}
                    onMouseDown={(e) => { e.stopPropagation(); }}
                    onInput={handleInput}
                    onBlur={commitLabel}
                    onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            commitLabel();
                            (e.target as HTMLElement).blur();
                        }
                        // Allow Backspace/Delete for editing
                        if (e.key === 'Escape') {
                            e.preventDefault();
                            (e.target as HTMLElement).blur();
                        }
                    }}
                    sx={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        right: 12,
                        bottom: 12,
                        outline: 'none',
                        overflow: 'hidden',
                        fontSize: '18px',
                        fontWeight: 500,
                        color: '#333',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        overflowWrap: 'anywhere',
                        userSelect: 'text',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                />

                {/* Handles: every node has 4 sources and 4 targets overlaid on the same positions */}
                {(() => {
                    const sides: Array<{ pos: Position; id: 'top' | 'right' | 'bottom' | 'left' }> = [
                        { pos: Position.Top, id: 'top' },
                        { pos: Position.Right, id: 'right' },
                        { pos: Position.Bottom, id: 'bottom' },
                        { pos: Position.Left, id: 'left' },
                    ];
                    return (
                        <>
                            {sides.map(({ pos, id }) => (
                                <React.Fragment key={`h-${id}`}>
                                    {/* Source handle */}
                                    <Handle type="source" position={pos} id={id} style={{ opacity: 0, width: '1px', height: '1px' }} />
                                    {/* Target handle (overlay on same spot) */}
                                    <Handle type="target" position={pos} id={id} style={{ opacity: 0, width: '1px', height: '1px' }} />
                                </React.Fragment>
                            ))}
                        </>
                    );
                })()}
                
                {/* Resize handles (ShapeNode style) */}
                {selected && (
                    <>
                        <Box data-resize-handle="nw" className="nodrag nopan" sx={{ position: 'absolute', top: -6, left: -6, width: 12, height: 12, backgroundColor: '#FFFFFF', border: '2px solid #5DCCBF', borderRadius: '2px', cursor: 'nw-resize', zIndex: 20, pointerEvents: 'auto' }} onMouseDown={(e) => handleResizeStart('nw', e)} />
                        <Box data-resize-handle="ne" className="nodrag nopan" sx={{ position: 'absolute', top: -6, right: -6, width: 12, height: 12, backgroundColor: '#FFFFFF', border: '2px solid #5DCCBF', borderRadius: '2px', cursor: 'ne-resize', zIndex: 20, pointerEvents: 'auto' }} onMouseDown={(e) => handleResizeStart('ne', e)} />
                        <Box data-resize-handle="sw" className="nodrag nopan" sx={{ position: 'absolute', bottom: -6, left: -6, width: 12, height: 12, backgroundColor: '#FFFFFF', border: '2px solid #5DCCBF', borderRadius: '2px', cursor: 'sw-resize', zIndex: 20, pointerEvents: 'auto' }} onMouseDown={(e) => handleResizeStart('sw', e)} />
                        <Box data-resize-handle="se" className="nodrag nopan" sx={{ position: 'absolute', bottom: -6, right: -6, width: 12, height: 12, backgroundColor: '#FFFFFF', border: '2px solid #5DCCBF', borderRadius: '2px', cursor: 'se-resize', zIndex: 20, pointerEvents: 'auto' }} onMouseDown={(e) => handleResizeStart('se', e)} />
                    </>
                )}
            </Box>

            {/* Connector Buttons - Hide on the side connected to parent (target side) */}
            {selected && (() => {
                const parentDir = (data as any)?.parentDir as 'top' | 'right' | 'bottom' | 'left' | undefined;
                // the child's target side is opposite of parentDir
                const targetSide = parentDir
                    ? (parentDir === 'right' ? 'left' : parentDir === 'left' ? 'right' : parentDir === 'top' ? 'bottom' : 'top')
                    : undefined;
                const renderBtn = (dir: 'top' | 'right' | 'bottom' | 'left') => (
                    <NodeConnectorButton
                        key={dir}
                        direction={dir}
                        onClick={handleConnectorClick}
                        variant={getConnectedDirections.has(dir) ? 'addMore' : 'add'}
                    />
                );
                return (
                    <>
                        {targetSide !== 'top' && renderBtn('top')}
                        {targetSide !== 'right' && renderBtn('right')}
                        {targetSide !== 'bottom' && renderBtn('bottom')}
                        {targetSide !== 'left' && renderBtn('left')}
                    </>
                );
            })()}

            {/* MindMap Toolbar (fill color + bold/underline + more) */}
            <MindMapToolbar
                isVisible={selected}
                position={{ x: width / 2, y: 0 }}
                currentFillColor={String((data as any)?.bgColor ?? '#FFFFFF')}
                isBold={formatState.bold}
                isUnderline={formatState.underline}
                isStrikethrough={formatState.strike}
                edgeStyle={((data as any)?.edgeStyle as 'solid' | 'dashed') ?? 'solid'}
                onFillColorChange={(c) => {
                    const updater = (data as any)?.onUpdateNode;
                    if (typeof updater === 'function') {
                        try { updater(id, { bgColor: c }); } catch {}
                    } else {
                        try { window.dispatchEvent(new CustomEvent('mindMap:updateNodeData', { detail: { id, patch: { bgColor: c } } })); } catch {}
                    }
                }}
                onBoldToggle={() => {
                    const el = editorRef.current;
                    if (!el) return;
                    try { el.focus(); } catch {}
                    try { document.execCommand('bold'); } catch {}
                    try {
                        const boldActive = document.queryCommandState('bold');
                        setFormatState((s) => ({ ...s, bold: !!boldActive }));
                    } catch {}
                    handleInput();
                }}
                onStrikethroughToggle={() => {
                    const el = editorRef.current;
                    if (!el) return;
                    try { el.focus(); } catch {}
                    try { document.execCommand('strikeThrough'); } catch {}
                    try {
                        const sActive = document.queryCommandState('strikeThrough');
                        setFormatState((s) => ({ ...s, strike: !!sActive }));
                    } catch {}
                    handleInput();
                }}
                onUnderlineToggle={() => {
                    const el = editorRef.current;
                    if (!el) return;
                    try { el.focus(); } catch {}
                    try { document.execCommand('underline'); } catch {}
                    try {
                        const uActive = document.queryCommandState('underline');
                        setFormatState((s) => ({ ...s, underline: !!uActive }));
                    } catch {}
                    handleInput();
                }}
                onEdgeStyleChange={(style) => {
                    const setter = (data as any)?.onSetEdgeStyle;
                    const updater = (data as any)?.onUpdateNode;
                    const patch = { edgeStyle: style };
                    if (typeof updater === 'function') {
                        try { updater(id, patch); } catch {}
                    } else {
                        try { window.dispatchEvent(new CustomEvent('mindMap:updateNodeData', { detail: { id, patch } })); } catch {}
                    }
                    if (typeof setter === 'function') {
                        try { setter(id, style); } catch {}
                    } else {
                        try { window.dispatchEvent(new CustomEvent('mindMap:updateEdgesStyle', { detail: { id, style } })); } catch {}
                    }
                }}
                onDelete={() => {
                    const deleter = (data as any)?.onDeleteNode;
                    if (typeof deleter === 'function') {
                        try { deleter(id); } catch {}
                    }
                }}
                onCopy={() => {
                    try { document.execCommand('copy'); } catch {}
                }}
            />
            
        </>
    );
};

export default MindMapNode;

