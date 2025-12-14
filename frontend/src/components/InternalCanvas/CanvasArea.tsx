import "@xyflow/react/dist/style.css";
import {
    ReactFlow,
    ReactFlowProvider,
    Background,
    Node,
    Edge,
    OnNodesDelete,
    OnEdgesDelete,
    NodeTypes,
    Connection,
    addEdge,
    NodeChange,
    applyNodeChanges,
    EdgeTypes,
} from "@xyflow/react";
import { useCallback, useEffect, forwardRef, useState, useRef, useMemo } from "react";
import type { ForwardedRef } from "react";
import { Box, GlobalStyles } from "@mui/material";
import { useUser } from "../../context/UserContext";
import CustomEdge from "../BlankCanvas/CustomEdge";
import { MindMapEdge } from "../InternalCanvas/MindMap";
import CustomSelection from "../BlankCanvas/CustomSelection";
import BeforeAssistant from "../BlankCanvas/BeforeAssistant";
import GroupSelectionOverlay from "../BlankCanvas/GroupSelectionOverlay";
import CombinedStickyNoteToolbar from "../BlankCanvas/CombinedStickyNoteToolbar";
import CanvasContextMenu from "../BlankCanvas/CanvasContextMenu";
import FileShareDialog from "../BlankCanvas/ShareDialogue";
import BottomControls from "../BlankCanvas/BottomControls";

interface InternalCanvasAreaProps {
    nodes: Node<Record<string, unknown>>[];
    edges: Edge[];
    setNodes: React.Dispatch<React.SetStateAction<Node<Record<string, unknown>>[]>>;
    setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
    nodeTypes: NodeTypes;
    onCanvasClick?: (event: React.MouseEvent) => void;
    isCommentMode?: boolean;
    isLiabraryOpen: boolean;
    isAssistantOpen: boolean;
    onNodeSelect?: (node: Node<any>) => void;
    onNodeDeselect?: () => void;
    onAutoSaveTrigger?: (action: 'immediate' | 'debounced') => void;
    onPromptSubmit?: (prompt: string, mode: 'ask' | 'agentic') => void;
    onDuplicateNode?: (nodeId: string, nodeData: any, position: { x: number; y: number }) => void;
    // Context menu handlers
    onContextMenuCopy?: () => void;
    onContextMenuCut?: () => void;
    onContextMenuPaste?: (position: { x: number; y: number }) => void;
    onContextMenuDelete?: () => void;
    onContextMenuGroup?: () => void;
    onContextMenuUngroup?: (groupId: string) => void;
    onContextMenuDownload?: () => void;
    onContextMenuAddComment?: (position: { x: number; y: number }) => void;
    onContextMenuWrapInSection?: () => void;
    hasClipboard?: boolean;
    isTextToolActive?: boolean;
    isShapeToolActive?: boolean;
    isTableToolActive?: boolean;
    // Shape tool mouse handlers
    onShapeMouseDown?: (event: React.MouseEvent) => void;
    onShapeMouseMove?: (event: React.MouseEvent) => void;
    onShapeMouseUp?: (event: React.MouseEvent) => void;
    // Comment system integration
    commentSystem?: React.ReactNode;
    onNodePositionChange?: (nodeId: string, position: { x: number; y: number }) => void;
}

const InternalCanvasArea = forwardRef(function InternalCanvasArea(props: InternalCanvasAreaProps, ref: ForwardedRef<HTMLDivElement>) {
    const {
        nodes,
        edges,
        setNodes,
        setEdges,
        nodeTypes,
        onCanvasClick,
        isCommentMode = false,
        isAssistantOpen,
        isLiabraryOpen,
        onNodeSelect,
        onNodeDeselect,
        onAutoSaveTrigger,
        onPromptSubmit,
        onDuplicateNode,
        onContextMenuCopy,
        onContextMenuCut,
        onContextMenuPaste,
        onContextMenuDelete,
        onContextMenuGroup,
        onContextMenuUngroup,
        onContextMenuDownload,
        onContextMenuAddComment,
        onContextMenuWrapInSection,
        hasClipboard = false,
        isTextToolActive = false,
        isShapeToolActive = false,
        isTableToolActive = false,
        onShapeMouseDown,
        onShapeMouseMove,
        onShapeMouseUp,
        commentSystem,
        onNodePositionChange,
    } = props;
    const edgeTypes: EdgeTypes = useMemo(() => ({
        "custom-edge": (edgeProps) => (
            <CustomEdge {...edgeProps} setEdges={setEdges} />
        ),
        "mindMapEdge": (edgeProps) => (
            <MindMapEdge {...edgeProps} setEdges={setEdges} />
        ),
        "default": (edgeProps) => {
            // Use MindMapEdge for mind map nodes, CustomEdge for others
            const sourceNode = nodes.find(n => n.id === edgeProps.source);
            const targetNode = nodes.find(n => n.id === edgeProps.target);
            if (sourceNode?.type === 'mindMapNode' || targetNode?.type === 'mindMapNode') {
                return <MindMapEdge {...edgeProps} setEdges={setEdges} />;
            }
            return <CustomEdge {...edgeProps} setEdges={setEdges} />;
        },
        "smoothstep": (edgeProps) => (
            <MindMapEdge {...edgeProps} setEdges={setEdges} />
        ),
    }), [setEdges, nodes]);

    // Stabilize nodeTypes object identity to avoid React Flow remounts
    const stableNodeTypesRef = useRef<NodeTypes | null>(null);
    if (stableNodeTypesRef.current === null) {
        stableNodeTypesRef.current = nodeTypes;
    }

    const { isSelectionMode, isChatFullScreen } = useUser();

    // State to track Alt/Option key for drag-to-copy functionality
    const [isAltPressed, setIsAltPressed] = useState(false);
    const [dragStartNode, setDragStartNode] = useState<Node<any> | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStartPosition, setDragStartPosition] = useState<{ x: number; y: number } | null>(null);
    const [isNormalDrag, setIsNormalDrag] = useState(false);
    const [ghostPosition, setGhostPosition] = useState<{ x: number; y: number } | null>(null);
    const [nodeDimensions, setNodeDimensions] = useState<{ width: number; height: number } | null>(null);

    // Combined toolbar state
    const [showCombinedToolbar, setShowCombinedToolbar] = useState(false);
    const [combinedToolbarPosition, setCombinedToolbarPosition] = useState({ x: 0, y: 0 });
    const combinedToolbarPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
    const [selectedStickyNotes, setSelectedStickyNotes] = useState<Array<{ id: string; data: any }>>([]);
    const [viewport, setViewport] = useState({ x: 0, y: 0, zoom: 1 });
    const [isAnyNodeDragging, setIsAnyNodeDragging] = useState(false);
    const [isGroupResizing, setIsGroupResizing] = useState(false);
    // Track group drag snapshot for Alt-duplicate
    const groupDragSnapshotRef = useRef<{ ids: string[]; positions: Record<string, { x: number; y: number }>; altDuplicate: boolean } | null>(null);

    // Context menu state
    const [contextMenuPosition, setContextMenuPosition] = useState<{ top: number; left: number } | null>(null);
    const [contextMenuClickPosition, setContextMenuClickPosition] = useState<{ x: number; y: number } | null>(null);

    // Handle custom selection events and node-invoked canvas actions
    useEffect(() => {
        const handleCustomSelection = (event: CustomEvent) => {
            const { selectedNodes } = event.detail;
            if (selectedNodes && selectedNodes.length > 0) {
                const nodeChanges = selectedNodes.map((node: Node) => ({ id: node.id, type: 'select' as const, selected: true }));
                setNodes((nds) => applyNodeChanges(nodeChanges, nds));
            }
        };

        const handleSelectNode = (event: CustomEvent) => {
            const { nodeId } = event.detail;
            if (nodeId) {
                setNodes((nds) => nds.map((n) => ({ ...n, selected: n.id === nodeId })));
            }
        };

        // Node-driven canvas actions (used by ImageNode menu)
        const onCanvasCopy = () => { try { onContextMenuCopy && onContextMenuCopy(); } catch { } };
        const onCanvasCut = () => { try { onContextMenuCut && onContextMenuCut(); } catch { } };
        const onCanvasDelete = () => { try { onContextMenuDelete && onContextMenuDelete(); } catch { } };
        const onCanvasAddComment = () => {
            if (onContextMenuAddComment) {
                // Use selected nodes' center if available, else viewport center
                const selected = nodes.filter(n => n.selected);
                if (selected.length > 0) {
                    const cx = selected.reduce((s, n) => s + n.position.x, 0) / selected.length;
                    const cy = selected.reduce((s, n) => s + n.position.y, 0) / selected.length;
                    onContextMenuAddComment({ x: cx, y: cy });
                } else {
                    const center = { x: (window.innerWidth / 2 - viewport.x) / (viewport.zoom || 1), y: (window.innerHeight / 2 - viewport.y) / (viewport.zoom || 1) };
                    onContextMenuAddComment(center);
                }
            }
        };
        const onCanvasWrapInSection = () => { try { onContextMenuWrapInSection && onContextMenuWrapInSection(); } catch { } };
        const onCanvasPaste = () => {
            if (onContextMenuPaste) {
                const pos = contextMenuClickPosition || (() => {
                    const selected = nodes.filter(n => n.selected);
                    if (selected.length > 0) {
                        const cx = selected.reduce((s, n) => s + n.position.x, 0) / selected.length;
                        const cy = selected.reduce((s, n) => s + n.position.y, 0) / selected.length;
                        return { x: cx, y: cy };
                    }
                    return { x: (window.innerWidth / 2 - viewport.x) / (viewport.zoom || 1), y: (window.innerHeight / 2 - viewport.y) / (viewport.zoom || 1) };
                })();
                onContextMenuPaste(pos);
            }
        };

        window.addEventListener('canvasCopy', onCanvasCopy);
        window.addEventListener('canvasCut', onCanvasCut);
        window.addEventListener('canvasPaste', onCanvasPaste);
        window.addEventListener('canvasDelete', onCanvasDelete);
        window.addEventListener('canvasAddComment', onCanvasAddComment);
        window.addEventListener('canvasWrapInSection', onCanvasWrapInSection);

        window.addEventListener('customSelection', handleCustomSelection as EventListener);
        window.addEventListener('selectNode', handleSelectNode as EventListener);

        return () => {
            window.removeEventListener('canvasCopy', onCanvasCopy);
            window.removeEventListener('canvasCut', onCanvasCut);
            window.removeEventListener('canvasPaste', onCanvasPaste);
            window.removeEventListener('canvasDelete', onCanvasDelete);
            window.removeEventListener('canvasAddComment', onCanvasAddComment);
            window.removeEventListener('canvasWrapInSection', onCanvasWrapInSection);

            window.removeEventListener('customSelection', handleCustomSelection as EventListener);
            window.removeEventListener('selectNode', handleSelectNode as EventListener);
        };
    }, [setNodes, nodes, onContextMenuCopy, onContextMenuCut, onContextMenuDelete, onContextMenuAddComment, onContextMenuWrapInSection, onContextMenuPaste, contextMenuClickPosition, viewport]);

    // Bridge event: open canvas context menu from external triggers (e.g., 3-dots in a node toolbar)
    useEffect(() => {
        const onOpenContext = (e: Event) => {
            const ev = e as CustomEvent<{ clientX: number; clientY: number }>;
            const { clientX, clientY } = ev.detail || { clientX: 0, clientY: 0 };
            // Compute canvas-relative coordinates using the main react-flow element
            const rfEl = document.querySelector('.react-flow') as HTMLElement | null;
            const bounds = rfEl?.getBoundingClientRect();
            if (!bounds) return;
            const canvasX = clientX - bounds.left;
            const canvasY = clientY - bounds.top;
            setContextMenuPosition({ top: clientY, left: clientX });
            setContextMenuClickPosition({ x: canvasX, y: canvasY });
        };
        window.addEventListener('openCanvasContextMenu', onOpenContext as EventListener);
        return () => window.removeEventListener('openCanvasContextMenu', onOpenContext as EventListener);
    }, []);

    // MindMap: external node data updates and edge style updates
    useEffect(() => {
        const onUpdateNodeData = (e: Event) => {
            const ev = e as CustomEvent<{ id: string; patch: Record<string, any> }>;
            const { id, patch } = ev.detail || { id: '', patch: {} };
            if (!id) return;
            setNodes((nds) => nds.map((n) => n.id === id ? ({ ...n, data: { ...n.data, ...patch } }) : n));
        };
        const onUpdateEdgesStyle = (e: Event) => {
            const ev = e as CustomEvent<{ id: string; style: 'solid' | 'dashed' }>;
            const { id, style } = ev.detail || { id: '', style: 'solid' };
            if (!id) return;
            // persist on node too
            setNodes((nds) => nds.map((n) => n.id === id ? ({ ...n, data: { ...n.data, edgeStyle: style } }) : n));
            setEdges((eds) => eds.map((edge) => edge.source === id ? ({
                ...edge,
                animated: false,
                style: style === 'dashed' ? { ...(edge.style || {}), strokeDasharray: '5,5' } : { ...(edge.style || {}), strokeDasharray: 'none' }
            }) : edge));
        };
        window.addEventListener('mindMap:updateNodeData', onUpdateNodeData as EventListener);
        window.addEventListener('mindMap:updateEdgesStyle', onUpdateEdgesStyle as EventListener);
        return () => {
            window.removeEventListener('mindMap:updateNodeData', onUpdateNodeData as EventListener);
            window.removeEventListener('mindMap:updateEdgesStyle', onUpdateEdgesStyle as EventListener);
        };
    }, [setNodes, setEdges]);

    // Handle Alt/Option key detection for drag-to-copy functionality
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.altKey || event.key === 'Alt') {
                setIsAltPressed(true);
            }
        };

        const handleKeyUp = (event: KeyboardEvent) => {
            if (!event.altKey && event.key === 'Alt') {
                setIsAltPressed(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // Track resize session state
    const resizeShiftRef = useRef<Map<string, { x: number; y: number }>>(new Map());
    const resizeStartCenterRef = useRef<Map<string, { x: number; y: number }>>(new Map());
    const resizeStartSizeRef = useRef<Map<string, { w: number; h: number }>>(new Map());
    const resizeFixedCornerRef = useRef<Map<string, { x: number; y: number }>>(new Map());
    const resizeCornerSignRef = useRef<Map<string, { sx: number; sy: number }>>(new Map());
    const resizePrevDraggableRef = useRef<Map<string, boolean>>(new Map());

    // Handle custom drag functionality (both normal drag and Alt + drag)
    useEffect(() => {
        const handleMouseDown = (event: MouseEvent) => {
            const target = event.target as HTMLElement;

            // Check if the target is a resize handle
            if (target.closest('[data-resize-handle]')) {
                return; // Don't interfere with resize
            }

            // Check if the click is on a text editor area - don't allow dragging
            if (target.closest('[contenteditable="true"]') ||
                target.closest('[data-placeholder="true"]') ||
                target.getAttribute('contenteditable') === 'true') {
                return; // Don't interfere with text editing
            }

            // Check if the click is on a text node - let ReactFlow handle it
            if (target.closest('[data-id*="text-"]')) {
                return; // Let ReactFlow handle text node dragging
            }

            // Check if the click is on toolbar elements - don't allow dragging
            if (target.closest('[data-toolbar="true"]') ||
                target.closest('[data-combined-toolbar]') ||
                target.closest('.MuiTooltip-popper') ||
                target.closest('.MuiMenu-root') ||
                target.closest('.MuiPaper-root') ||
                target.closest('.MuiMenuItem-root') ||
                target.closest('.MuiIconButton-root') ||
                target.closest('.MuiButtonBase-root')) {
                return; // Don't interfere with toolbar interactions
            }

            const nodeElement = target.closest('[data-id]') as HTMLElement;

            if (nodeElement) {
                const nodeId = nodeElement.getAttribute('data-id');
                const node = nodes.find(n => n.id === nodeId);

                // Do not start custom drag logic for doc nodes; let ReactFlow handle them
                // and rely on the per-node `draggable` flag (toggled by onEditingChange)
                if (node && node.type === 'doc') {
                    return;
                }

                if (node) {
                    // Check if this is a selection operation (Shift+click or Ctrl/Cmd+click)
                    const isSelectionOperation = event.shiftKey || event.ctrlKey || event.metaKey;

                    if (isSelectionOperation) {
                        // Allow ReactFlow to handle selection - don't interfere
                        return;
                    }

                    // Prevent default ReactFlow behavior for drag operations
                    event.preventDefault();
                    event.stopPropagation();

                    // Get actual node dimensions from DOM
                    const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
                    if (nodeElement) {
                        const rect = nodeElement.getBoundingClientRect();
                        setNodeDimensions({ width: rect.width, height: rect.height });
                    }

                    setIsDragging(true);
                    setDragStartNode(node);
                    setDragStartPosition({ x: event.clientX, y: event.clientY });
                    setIsNormalDrag(!isAltPressed);

                    // Dispatch custom event for sticky notes to hide toolbar
                    if (node.type === 'stickyNote') {
                        // Debug: console.log('Dispatching stickyNoteDragStart for:', node.id);
                        const dragStartEvent = new CustomEvent('stickyNoteDragStart', {
                            detail: { nodeId: node.id }
                        });
                        window.dispatchEvent(dragStartEvent);
                        // Also set global variable for CSS targeting
                        (window as any).__stickyNoteDragging = node.id;
                        // Force hide toolbar immediately to prevent lag
                        (window as any).__forceHideStickyToolbar = node.id;
                    }
                }
            }
        };

        const handleMouseMove = (event: MouseEvent) => {
            // Check if we're in a resize operation
            if (event.target && (event.target as HTMLElement).closest('[data-resize-handle]')) {
                return; // Don't interfere with resize
            }

            if (!isDragging || !dragStartNode) return;

            // Prevent default behavior during drag
            event.preventDefault();
            event.stopPropagation();

            // Update ghost position to follow cursor
            setGhostPosition({ x: event.clientX, y: event.clientY });

            if (isNormalDrag) {
                // Normal drag - move the original node
                const deltaX = event.clientX - (dragStartPosition?.x || 0);
                const deltaY = event.clientY - (dragStartPosition?.y || 0);

                // Transform screen pixel deltas to ReactFlow coordinate space
                const zoomedDeltaX = deltaX / (viewport.zoom || 1);
                const zoomedDeltaY = deltaY / (viewport.zoom || 1);

                const newPosition = {
                    x: dragStartNode.position.x + zoomedDeltaX,
                    y: dragStartNode.position.y + zoomedDeltaY
                };

                // Use requestAnimationFrame for smoother updates, but throttle for better performance
                const lastUpdate = (dragStartNode as any)._lastUpdate;
                if (!lastUpdate || Date.now() - lastUpdate > 16) {
                    requestAnimationFrame(() => {
                        setNodes((prevNodes) =>
                            prevNodes.map((node) =>
                                node.id === dragStartNode.id
                                    ? { ...node, position: newPosition, _lastUpdate: Date.now() }
                                    : node
                            )
                        );
                    });
                }
            }
        };

        const handleMouseUp = (_event: MouseEvent) => {
            // Check if we're in a resize operation
            if (_event.target && (_event.target as HTMLElement).closest('[data-resize-handle]')) {
                return; // Don't interfere with resize
            }

            if (!isDragging || !dragStartNode || !dragStartPosition) return;

            // Prevent default behavior
            _event.preventDefault();
            _event.stopPropagation();

            const deltaX = _event.clientX - dragStartPosition.x;
            const deltaY = _event.clientY - dragStartPosition.y;

            if (isAltPressed) {
                // Alt + drag - create a copy
                if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
                    // Get the ReactFlow viewport element bounds
                    const reactFlowElement = document.querySelector('.react-flow__viewport');
                    if (reactFlowElement) {
                        const bounds = reactFlowElement.getBoundingClientRect();

                        // Calculate the absolute position where the mouse is released
                        // relative to the ReactFlow canvas
                        const canvasX = _event.clientX - bounds.left;
                        const canvasY = _event.clientY - bounds.top;

                        // Transform screen coordinates to ReactFlow coordinate space
                        const flowX = (canvasX - viewport.x) / viewport.zoom;
                        const flowY = (canvasY - viewport.y) / viewport.zoom;

                        const newPosition = {
                            x: flowX,
                            y: flowY
                        };

                        if (onDuplicateNode) {
                            const newNodeData = {
                                ...dragStartNode.data,
                                id: `${dragStartNode.id}-copy-${Date.now()}`,
                                title: dragStartNode.data?.title ? `${dragStartNode.data.title} (Copy)` : 'Copy',
                            };

                            onDuplicateNode(dragStartNode.id, newNodeData, newPosition);
                        }
                    }
                }
            }

            // Dispatch custom event for sticky notes to show toolbar again
            if (dragStartNode && dragStartNode.type === 'stickyNote') {
                // Debug: console.log('Dispatching stickyNoteDragEnd for:', dragStartNode.id);
                const dragEndEvent = new CustomEvent('stickyNoteDragEnd', {
                    detail: { nodeId: dragStartNode.id }
                });
                window.dispatchEvent(dragEndEvent);
                // Clear global variables
                (window as any).__stickyNoteDragging = null;
                (window as any).__forceHideStickyToolbar = null;
            }

            // Reset drag state
            setIsDragging(false);
            setDragStartNode(null);
            setDragStartPosition(null);
            setIsNormalDrag(false);
            setGhostPosition(null);
            setNodeDimensions(null);
        };

        document.addEventListener('mousedown', handleMouseDown, { capture: true });
        document.addEventListener('mousemove', handleMouseMove, { capture: true });
        document.addEventListener('mouseup', handleMouseUp, { capture: true });

        const cornerSigns = (handle: string) => {
            switch (handle) {
                case 'se': return { sx: -1, sy: -1 }; // fixed NW
                case 'sw': return { sx: 1, sy: -1 };  // fixed NE
                case 'ne': return { sx: -1, sy: 1 };  // fixed SW
                case 'nw': return { sx: 1, sy: 1 };   // fixed SE
                default: return { sx: -1, sy: -1 };
            }
        };

        // Handle resize start: capture start center/size and compute fixed corner
        const handleStickyResizeStart = (event: any) => {
            const { nodeId, width, height, handle } = event.detail || {};
            if (!nodeId || typeof width !== 'number' || typeof height !== 'number' || !handle) return;
            const current = nodes.find(n => n.id === nodeId);
            if (!current) return;
            // Compute visual center from DOM to be robust even if node.position was set as top-left
            const rfViewport = document.querySelector('.react-flow__viewport');
            const nodeEl = document.querySelector(`[data-id="${nodeId}"]`);
            const zoom = viewport?.zoom || 1;
            let C0 = { x: current.position.x, y: current.position.y };
            try {
                if (rfViewport && nodeEl) {
                    const vpRect = rfViewport.getBoundingClientRect();
                    const nRect = (nodeEl as HTMLElement).getBoundingClientRect();
                    const centerScreenX = nRect.left + nRect.width / 2;
                    const centerScreenY = nRect.top + nRect.height / 2;
                    const canvasX = centerScreenX - vpRect.left;
                    const canvasY = centerScreenY - vpRect.top;
                    const flowX = (canvasX - viewport.x) / zoom;
                    const flowY = (canvasY - viewport.y) / zoom;
                    C0 = { x: flowX, y: flowY };
                }
            } catch { }
            const { sx, sy } = cornerSigns(handle);
            const widthFlow = width / zoom;
            const heightFlow = height / zoom;
            const fixedCorner = { x: C0.x + sx * (widthFlow / 2), y: C0.y + sy * (heightFlow / 2) };
            resizeStartCenterRef.current.set(nodeId, C0);
            resizeStartSizeRef.current.set(nodeId, { w: widthFlow, h: heightFlow });
            resizeFixedCornerRef.current.set(nodeId, fixedCorner);
            resizeCornerSignRef.current.set(nodeId, { sx, sy });
            // Temporarily disable dragging on the node during resize to avoid accidental moves
            try {
                setNodes(prev => prev.map(n => {
                    if (n.id !== nodeId) return n;
                    resizePrevDraggableRef.current.set(nodeId, (n as any).draggable !== false);
                    return { ...n, draggable: false } as any;
                }));
            } catch { }
        };

        // Handle resizing: compute center from fixed corner and current size
        let pendingTargets = new Map<string, { x: number; y: number; wf: number; hf: number }>();
        let rafId: number | 0 = 0;

        const handleStickyResizing = (event: any) => {
            const { nodeId, width, height, handle } = event.detail || {};
            if (!nodeId || typeof width !== 'number' || typeof height !== 'number') return;

            // Convert screen pixels to flow units using current zoom
            const zoom = viewport?.zoom || 1;
            const widthFlow = width / zoom;
            const heightFlow = height / zoom;

            if (!resizeFixedCornerRef.current.has(nodeId)) {
                // If start wasn't captured (edge case), initialize now using this event
                const current = nodes.find(n => n.id === nodeId);
                if (!current) return;
                const C0 = { x: current.position.x, y: current.position.y };
                const { sx, sy } = cornerSigns(handle || 'se');
                const fixedCorner = { x: C0.x + sx * (widthFlow / 2), y: C0.y + sy * (heightFlow / 2) };
                resizeFixedCornerRef.current.set(nodeId, fixedCorner);
                resizeCornerSignRef.current.set(nodeId, { sx, sy });
            }

            const fixedCorner = resizeFixedCornerRef.current.get(nodeId);
            const signs = resizeCornerSignRef.current.get(nodeId);
            if (!fixedCorner || !signs) return;

            const targetX = fixedCorner.x + (-signs.sx) * (widthFlow / 2);
            const targetY = fixedCorner.y + (-signs.sy) * (heightFlow / 2);
            pendingTargets.set(nodeId, { x: targetX, y: targetY, wf: widthFlow, hf: heightFlow });

            if (!rafId) {
                rafId = requestAnimationFrame(() => {
                    const toApply = new Map(pendingTargets);
                    pendingTargets.clear();
                    rafId = 0;
setNodes(prev => prev.map(n => {
                        const t = toApply.get(n.id);
                        if (!t) return n;
                        // For mindMapNode, keep current position to avoid snap-back after user moved it
                        const isMindMap = (n as any).type === 'mindMapNode';
                        return {
                            ...n,
                            position: isMindMap ? (n as any).position : { x: t.x, y: t.y },
                            data: { ...(n as any).data, width: t.wf, height: t.hf }
                        } as any;
                    }));
                });
            }
        };

        const handleStickyResizeEnd = (event: any) => {
            const { nodeId } = event.detail || {};
            if (!nodeId) return;
            resizeStartCenterRef.current.delete(nodeId);
            resizeStartSizeRef.current.delete(nodeId);
            resizeFixedCornerRef.current.delete(nodeId);
            resizeCornerSignRef.current.delete(nodeId);
            // Restore previous draggable state
            try {
                const prev = resizePrevDraggableRef.current.get(nodeId);
                setNodes(prevNodes => prevNodes.map(n => (n.id === nodeId ? { ...n, draggable: prev !== false } as any : n)));
            } catch { }
            resizePrevDraggableRef.current.delete(nodeId);
        };

        window.addEventListener('stickyNoteResizeStart', handleStickyResizeStart as EventListener);
        window.addEventListener('stickyNoteResizing', handleStickyResizing as EventListener);
        window.addEventListener('stickyNoteResizeEnd', handleStickyResizeEnd as EventListener);

        return () => {
            document.removeEventListener('mousedown', handleMouseDown, { capture: true });
            document.removeEventListener('mousemove', handleMouseMove, { capture: true });
            document.removeEventListener('mouseup', handleMouseUp, { capture: true });
            window.removeEventListener('stickyNoteResizeStart', handleStickyResizeStart as EventListener);
            window.removeEventListener('stickyNoteResizing', handleStickyResizing as EventListener);
            window.removeEventListener('stickyNoteResizeEnd', handleStickyResizeEnd as EventListener);
        };
    }, [isDragging, dragStartNode, dragStartPosition, nodes, onDuplicateNode, isAltPressed, isNormalDrag, setNodes, viewport]);

    const handlePaneClick = (event: React.MouseEvent) => {
        if ((isCommentMode || isTableToolActive || isTextToolActive || isShapeToolActive) && onCanvasClick) {
            // Prevent event from bubbling and ensure we get the right coordinates
            event.preventDefault();
            event.stopPropagation();
            onCanvasClick(event);
        }
    };

    const handleNodesDelete: OnNodesDelete = (nodesToDelete) => {
        console.log('Deleting nodes:', nodesToDelete);
        const nodeIdsToDelete = nodesToDelete.map((node) => node.id);

        setNodes((prevNodes) => {
            const filteredNodes = prevNodes.filter((node) => !nodeIdsToDelete.includes(node.id));
            console.log('Nodes after deletion:', filteredNodes);
            return filteredNodes;
        });

        setEdges((prevEdges) => {
            const filteredEdges = prevEdges.filter(
                (edge) =>
                    !nodeIdsToDelete.includes(edge.source) &&
                    !nodeIdsToDelete.includes(edge.target)
            );
            console.log('Edges after deletion:', filteredEdges);
            return filteredEdges;
        });
    };

    const handleEdgesDelete: OnEdgesDelete = (edgesToDelete) => {
        const edgeIdsToDelete = edgesToDelete.map((edge) => edge.id);

        setEdges((prevEdges) =>
            prevEdges.filter((edge) => !edgeIdsToDelete.includes(edge.id))
        );
    };

    const onConnect = useCallback(
        (connection: Connection) => {
            console.log('Connection attempted:', connection);
            setEdges((eds) =>
                addEdge(
                    {
                        ...connection,
                        type: "custom-edge",
                        animated: true,
                    },
                    eds
                )
            );
        },
        [setEdges]
    );

    // Handle viewport changes to update toolbar position
    const onViewportChange = useCallback((newViewport: any) => {
        setViewport(newViewport);
    }, []);

    const onNodesChange = useCallback(
        (changes: NodeChange[]) => {
            console.log('Node changes:', changes);
            setNodes((nds) => applyNodeChanges(changes, nds));

            // Handle node selection for AI context
            changes.forEach(change => {
                if (change.type === 'position') {
                    // Track any dragging to hide combined toolbar
                    if (change.dragging) {
                        setIsAnyNodeDragging(true);
                    } else {
                        // When a position change ends, check if any elements are still dragging
                        // If none are dragging, clear flag
                        const stillDragging = changes.some(c => c.type === 'position' && c.dragging);
                        if (!stillDragging) setIsAnyNodeDragging(false);

                        // Notify comment system of position change when dragging ends
                        if (change.position && onNodePositionChange) {
                            onNodePositionChange(change.id, change.position);
                        }
                    }
                }

                if (change.type === 'select' && change.selected) {
                    console.log('Node selected:', change.id);
                    const selectedNode = nodes.find(node => node.id === change.id);
                    if (selectedNode && onNodeSelect) {
                        onNodeSelect(selectedNode);
                    }
                } else if (change.type === 'select' && !change.selected) {
                    console.log('Node deselected:', change.id);
                    // Clear any stale resize state for the deselected node
                    if (change.id.includes('sticky-')) {
                        resizeStartCenterRef.current.delete(change.id);
                        resizeStartSizeRef.current.delete(change.id);
                        resizeFixedCornerRef.current.delete(change.id);
                        resizeCornerSignRef.current.delete(change.id);
                    }
                    if (onNodeDeselect) {
                        onNodeDeselect();
                    }
                }

                // Handle drag start/end for performance optimization
                if (change.type === 'position' && change.dragging) {
                    const nodeElement = document.querySelector(`[data-id="${change.id}"]`) as HTMLElement;
                    if (nodeElement) {
                        nodeElement.classList.add('dragging');
                    }
                } else if (change.type === 'position' && !change.dragging) {
                    const nodeElement = document.querySelector(`[data-id="${change.id}"]`) as HTMLElement;
                    if (nodeElement) {
                        nodeElement.classList.remove('dragging');
                    }
                }
            });

            // Check for combined toolbar after all changes are applied
            setTimeout(() => {
                const updatedNodes = applyNodeChanges(changes, nodes);
                const selectedStickyNotes = updatedNodes.filter(node =>
                    node.selected && node.type === 'stickyNote'
                );


                if (selectedStickyNotes.length >= 2) {
                    // Calculate center position of selected sticky notes
                    const centerX = selectedStickyNotes.reduce((sum, node) => sum + node.position.x, 0) / selectedStickyNotes.length;
                    const centerY = selectedStickyNotes.reduce((sum, node) => sum + node.position.y, 0) / selectedStickyNotes.length;

                    // Calculate position relative to viewport
                    const adjustedX = (centerX * viewport.zoom) + viewport.x;
                    const adjustedY = (centerY * viewport.zoom) + viewport.y;

                    setSelectedStickyNotes(selectedStickyNotes.map(node => ({ id: node.id, data: node.data })));
                    setCombinedToolbarPosition({ x: adjustedX, y: adjustedY });
                    setShowCombinedToolbar(true);
                    // Set global state for sticky notes to check
                    (window as any).__isMultiSelection = true;
                    // Dispatch custom event to notify components of multi-selection state change
                    window.dispatchEvent(new CustomEvent('multiSelectionChanged', {
                        detail: { isMultiSelection: true }
                    }));
                } else {
                    setShowCombinedToolbar(false);
                    setSelectedStickyNotes([]);
                    // Clear global state
                    (window as any).__isMultiSelection = false;
                    // Dispatch custom event to notify components of multi-selection state change
                    window.dispatchEvent(new CustomEvent('multiSelectionChanged', {
                        detail: { isMultiSelection: false }
                    }));
                }
            }, 0);

            // Trigger auto-save for position changes, dimension changes, etc.
            const hasSignificantChanges = changes.some(change =>
                change.type === 'position' ||
                change.type === 'dimensions' ||
                change.type === 'remove'
            );

            if (hasSignificantChanges && onAutoSaveTrigger) {
                onAutoSaveTrigger('debounced');
            }
        },
        [setNodes, nodes, onNodeSelect, onNodeDeselect, onAutoSaveTrigger]
    );

    useEffect(() => {
        if (!isCommentMode) {
            setNodes((prevNodes) =>
                prevNodes.map((node) =>
                    node.type === "commentNode"
                        ? { ...node, hidden: true } // ✅ hide the comment node
                        : node
                )
            );
        } else {
            setNodes((prevNodes) =>
                prevNodes.map((node) =>
                    node.type === "commentNode"
                        ? { ...node, hidden: false } // ✅ show the comment node again
                        : node
                )
            );
        }
    }, [isCommentMode]);
    useEffect(() => {
        console.log("BeforeAssistant", isAssistantOpen, isLiabraryOpen)
    }, [isAssistantOpen, isLiabraryOpen])

    // Bulk operation handlers for combined toolbar
    const handleBulkColorChange = useCallback((color: string) => {
        setNodes(prevNodes =>
            prevNodes.map(node =>
                selectedStickyNotes.some(selected => selected.id === node.id)
                    ? { ...node, data: { ...node.data, color } }
                    : node
            )
        );
    }, [selectedStickyNotes, setNodes]);

    const handleBulkFontFamilyChange = useCallback((fontFamily: string) => {
        setNodes(prevNodes =>
            prevNodes.map(node =>
                selectedStickyNotes.some(selected => selected.id === node.id)
                    ? { ...node, data: { ...node.data, fontFamily } }
                    : node
            )
        );
    }, [selectedStickyNotes, setNodes]);

    const handleBulkFontSizeChange = useCallback((fontSize: string) => {
        setNodes(prevNodes =>
            prevNodes.map(node =>
                selectedStickyNotes.some(selected => selected.id === node.id)
                    ? { ...node, data: { ...node.data, fontSize } }
                    : node
            )
        );
    }, [selectedStickyNotes, setNodes]);

    const handleBulkFormattingChange = useCallback((format: 'bold' | 'italic' | 'underline' | 'strikethrough' | 'link') => {
        if (!selectedStickyNotes.length) return;
        const ids = selectedStickyNotes.map(s => s.id);

        setNodes(prevNodes => prevNodes.map(node => {
            if (!ids.includes(node.id)) return node;
            const ts = (node.data?.textStyle || {}) as {
                bold?: boolean;
                italic?: boolean;
                underline?: boolean;
                strikethrough?: boolean
            };
            const next = { ...ts } as any;

            // Toggle the formatting
            switch (format) {
                case 'bold':
                    next.bold = !ts.bold;
                    break;
                case 'italic':
                    next.italic = !ts.italic;
                    break;
                case 'underline':
                    next.underline = !ts.underline;
                    break;
                case 'strikethrough':
                    next.strikethrough = !ts.strikethrough;
                    break;
            }

            return { ...node, data: { ...node.data, textStyle: next } };
        }));

        // Dispatch event for immediate visual feedback
        try {
            const ev = new CustomEvent('stickyNoteBulkFormat', {
                detail: { ids, format }
            });
            window.dispatchEvent(ev);
        } catch { }
    }, [selectedStickyNotes, setNodes]);

    const handleBulkListChange = useCallback((listType: 'bullet' | 'number' | 'none') => {
        if (!selectedStickyNotes.length) return;
        const ids = selectedStickyNotes.map(s => s.id);
        setNodes(prevNodes => prevNodes.map(node => {
            if (!ids.includes(node.id)) return node;
            return { ...node, data: { ...node.data, listType } };
        }));
        try {
            const ev = new CustomEvent('stickyNoteBulkList', { detail: { ids, listType } });
            window.dispatchEvent(ev);
        } catch { }
    }, [selectedStickyNotes, setNodes]);

    const handleBulkDelete = useCallback(() => {
        const nodeIdsToDelete = selectedStickyNotes.map(note => note.id);
        setNodes(prevNodes => prevNodes.filter(node => !nodeIdsToDelete.includes(node.id)));
        setShowCombinedToolbar(false);
        setSelectedStickyNotes([]);
    }, [selectedStickyNotes, setNodes]);

    const handleBulkCopy = useCallback(() => {
        console.log('Bulk copy:', selectedStickyNotes);
        // Implement bulk copy functionality
    }, [selectedStickyNotes]);

    const handleBulkCut = useCallback(() => {
        console.log('Bulk cut:', selectedStickyNotes);
        // Implement bulk cut functionality
    }, [selectedStickyNotes]);

    const handleBulkPaste = useCallback(() => {
        console.log('Bulk paste:', selectedStickyNotes);
        // Implement bulk paste functionality
    }, [selectedStickyNotes]);

    const handleBulkDownload = useCallback(() => {
        console.log('Bulk download:', selectedStickyNotes);
        // Implement bulk download functionality
    }, [selectedStickyNotes]);

    const handleBulkComment = useCallback(() => {
        console.log('Bulk comment:', selectedStickyNotes);
        // Implement bulk comment functionality
    }, [selectedStickyNotes]);

    // Context menu handlers
    const handleContextMenu = useCallback((event: any) => {
        event.preventDefault();

        // Check if event has currentTarget (React synthetic event) or target (native event)
        const targetElement = event.currentTarget || event.target;

        // Get the ReactFlow viewport element to calculate proper canvas coordinates
        const reactFlowBounds = (targetElement as HTMLElement)?.getBoundingClientRect();
        if (!reactFlowBounds) return;

        const canvasX = event.clientX - reactFlowBounds.left;
        const canvasY = event.clientY - reactFlowBounds.top;

        setContextMenuPosition({
            top: event.clientY,
            left: event.clientX,
        });
        setContextMenuClickPosition({ x: canvasX, y: canvasY });
    }, []);

    // Context menu trigger from group overlay (right-click over multi-select border/area)
    const handleOverlayContextMenu = useCallback((clientX: number, clientY: number) => {
        // Compute canvas-relative coordinates using the main react-flow element
        const rfEl = document.querySelector('.react-flow') as HTMLElement | null;
        const bounds = rfEl?.getBoundingClientRect();
        if (!bounds) return;
        const canvasX = clientX - bounds.left;
        const canvasY = clientY - bounds.top;
        setContextMenuPosition({ top: clientY, left: clientY ? clientX : clientX });
        setContextMenuClickPosition({ x: canvasX, y: canvasY });
    }, []);

    // Handle context menu on nodes
    const handleNodeContextMenu = useCallback((event: any, node: Node) => {
        event.preventDefault();

        // Select the node if it's not already selected
        if (!node.selected) {
            setNodes((nds) =>
                nds.map((n) => ({
                    ...n,
                    selected: n.id === node.id,
                }))
            );
        }

        // Show context menu at cursor position
        setContextMenuPosition({
            top: event.clientY,
            left: event.clientX,
        });

        // Calculate canvas position
        const reactFlowBounds = event.currentTarget?.getBoundingClientRect?.() ||
            document.querySelector('.react-flow')?.getBoundingClientRect();
        if (reactFlowBounds) {
            const canvasX = event.clientX - reactFlowBounds.left;
            const canvasY = event.clientY - reactFlowBounds.top;
            setContextMenuClickPosition({ x: canvasX, y: canvasY });
        }
    }, [setNodes]);

    const handleContextMenuClose = useCallback(() => {
        setContextMenuPosition(null);
        setContextMenuClickPosition(null);
    }, []);

    const handleContextMenuCopy = useCallback(() => {
        if (onContextMenuCopy) {
            onContextMenuCopy();
        }
    }, [onContextMenuCopy]);

    const handleContextMenuCut = useCallback(() => {
        if (onContextMenuCut) {
            onContextMenuCut();
        }
    }, [onContextMenuCut]);

    const handleContextMenuPaste = useCallback(() => {
        if (onContextMenuPaste && contextMenuClickPosition) {
            onContextMenuPaste(contextMenuClickPosition);
        }
    }, [onContextMenuPaste, contextMenuClickPosition]);

    const handleContextMenuDelete = useCallback(() => {
        if (onContextMenuDelete) {
            onContextMenuDelete();
        }
    }, [onContextMenuDelete]);

    const handleContextMenuGroup = useCallback(() => {
        if (onContextMenuGroup) {
            onContextMenuGroup();
        }
    }, [onContextMenuGroup]);

    const handleContextMenuUngroup = useCallback(() => {
        const groupNode = nodes.find(node => node.selected && node.type === 'groupNode');
        if (onContextMenuUngroup && groupNode) {
            onContextMenuUngroup(groupNode.id);
        }
    }, [onContextMenuUngroup, nodes]);

    const handleContextMenuDownload = useCallback(() => {
        if (onContextMenuDownload) {
            onContextMenuDownload();
        }
    }, [onContextMenuDownload]);

    const handleContextMenuAddComment = useCallback(() => {
        if (onContextMenuAddComment && contextMenuClickPosition) {
            onContextMenuAddComment(contextMenuClickPosition);
        }
    }, [onContextMenuAddComment, contextMenuClickPosition]);

    const handleContextMenuWrapInSection = useCallback(() => {
        if (onContextMenuWrapInSection) {
            onContextMenuWrapInSection();
        }
    }, [onContextMenuWrapInSection]);

    // Get selected nodes for context menu
    const selectedNodes = nodes.filter(node => node.selected);

    // Hide/show combined toolbar based on sticky note drag events
    useEffect(() => {
        const onDragStart = () => setIsAnyNodeDragging(true);
        const onDragEnd = () => setIsAnyNodeDragging(false);
        window.addEventListener('stickyNoteDragStart', onDragStart as EventListener);
        window.addEventListener('stickyNoteDragEnd', onDragEnd as EventListener);
        return () => {
            window.removeEventListener('stickyNoteDragStart', onDragStart as EventListener);
            window.removeEventListener('stickyNoteDragEnd', onDragEnd as EventListener);
        };
    }, []);

    // Handle click outside to close combined toolbar
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showCombinedToolbar) {
                const target = event.target as HTMLElement;
                const isCombinedToolbar = target.closest('[data-combined-toolbar]');
                const isStickyNote = target.closest('[data-id*="sticky-"]');

                if (!isCombinedToolbar && !isStickyNote) {
                    setShowCombinedToolbar(false);
                    setSelectedStickyNotes([]);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showCombinedToolbar]);

    // Alternative selection detection using direct node monitoring
    useEffect(() => {
        const checkSelection = () => {
            const selectedStickyNotes = nodes.filter(node =>
                node.selected && node.type === 'stickyNote'
            );

            if (selectedStickyNotes.length >= 2) {
                const centerX = selectedStickyNotes.reduce((sum, node) => sum + node.position.x, 0) / selectedStickyNotes.length;
                const centerY = selectedStickyNotes.reduce((sum, node) => sum + node.position.y, 0) / selectedStickyNotes.length;

                // Calculate position relative to viewport
                const adjustedX = (centerX * viewport.zoom) + viewport.x;
                const adjustedY = (centerY * viewport.zoom) + viewport.y;

                setSelectedStickyNotes(selectedStickyNotes.map(node => ({ id: node.id, data: node.data })));
                setCombinedToolbarPosition({ x: adjustedX, y: adjustedY });
                setShowCombinedToolbar(true);
                (window as any).__isMultiSelection = true;
                // Dispatch custom event to notify components of multi-selection state change
                window.dispatchEvent(new CustomEvent('multiSelectionChanged', {
                    detail: { isMultiSelection: true }
                }));
            } else {
                setShowCombinedToolbar(false);
                setSelectedStickyNotes([]);
                (window as any).__isMultiSelection = false;
                // Dispatch custom event to notify components of multi-selection state change
                window.dispatchEvent(new CustomEvent('multiSelectionChanged', {
                    detail: { isMultiSelection: false }
                }));
            }
        };

        // Only check when nodes change, not on every viewport change
        checkSelection();
    }, [nodes]); // Removed viewport dependency


    // Bridge: listen for combined toolbar events as a fallback to ensure reliability
    useEffect(() => {
        const onTBcopy = () => {
            if (onContextMenuCopy) onContextMenuCopy();
        };
        const onTBcut = () => {
            if (onContextMenuCut) onContextMenuCut();
        };
        const onTBpaste = () => {
            if (!onContextMenuPaste) return;
            // Prefer center of current selection in canvas coords
            const currentNodes = nodes.filter((n) => selectedStickyNotes.some((s) => s.id === n.id));
            if (currentNodes.length > 0) {
                const cx = currentNodes.reduce((s, n) => s + n.position.x, 0) / currentNodes.length;
                const cy = currentNodes.reduce((s, n) => s + n.position.y, 0) / currentNodes.length;
                onContextMenuPaste({ x: cx, y: cy });
            } else {
                const fallback = { x: (viewport.x + window.innerWidth / 2) / (viewport.zoom || 1), y: (viewport.y + window.innerHeight / 2) / (viewport.zoom || 1) };
                onContextMenuPaste(fallback);
            }
        };
        window.addEventListener('combinedToolbar:copy', onTBcopy as EventListener);
        window.addEventListener('combinedToolbar:cut', onTBcut as EventListener);
        window.addEventListener('combinedToolbar:paste', onTBpaste as EventListener);
        return () => {
            window.removeEventListener('combinedToolbar:copy', onTBcopy as EventListener);
            window.removeEventListener('combinedToolbar:cut', onTBcut as EventListener);
            window.removeEventListener('combinedToolbar:paste', onTBpaste as EventListener);
        };
    }, [nodes, selectedStickyNotes, viewport, onContextMenuCopy, onContextMenuCut, onContextMenuPaste]);

    // Listen to group drag events for Alt/Option duplicate
    useEffect(() => {
        const onGroupDragStart = (e: Event) => {
            const ev = e as CustomEvent;
            const ids: string[] = ev.detail?.ids || [];
            const altDuplicate: boolean = !!ev.detail?.altDuplicate;
            if (!ids.length) return;
            const positions: Record<string, { x: number; y: number }> = {};
            nodes.forEach((n) => {
                if (ids.includes(n.id)) positions[n.id] = { x: (n as any).position?.x ?? 0, y: (n as any).position?.y ?? 0 };
            });
            groupDragSnapshotRef.current = { ids, positions, altDuplicate };
        };
        const onGroupDragEnd = (e: Event) => {
            const ev = e as CustomEvent;
            const ids: string[] = ev.detail?.ids || [];
            const altDuplicate: boolean = !!ev.detail?.altDuplicate;
            const dxFlow: number = typeof ev.detail?.dxFlow === 'number' ? ev.detail.dxFlow : 0;
            const dyFlow: number = typeof ev.detail?.dyFlow === 'number' ? ev.detail.dyFlow : 0;
            if (!ids.length || !groupDragSnapshotRef.current) return;
            if (altDuplicate && onDuplicateNode) {
                // Duplicate nodes at original position + delta; originals must remain in place
                const snapshot = groupDragSnapshotRef.current;
                const idSet = new Set(ids);
                const originalsInfo: Record<string, { data: any; type: string }> = {};
                nodes.forEach((n) => {
                    if (idSet.has(n.id)) originalsInfo[n.id] = { data: n.data, type: (n as any).type || '' };
                });
                // Create duplicates at target positions computed from snapshot
                Object.keys(snapshot.positions).forEach((id) => {
                    if (!idSet.has(id)) return;
                    const origPos = snapshot.positions[id];
                    const info = originalsInfo[id];
                    if (!info) return;
                    const target = { x: origPos.x + dxFlow, y: origPos.y + dyFlow };
                    try {
                        onDuplicateNode(id, info.data, target);
                    } catch { }
                });
                // Ensure originals are at their original snapshot positions (in case any movement slipped through)
                const originalPositions = snapshot.positions;
                setNodes((prev) => prev.map((n) => (idSet.has(n.id) ? { ...n, position: originalPositions[n.id] || (n as any).position } : n)));
                // Select the newly duplicated nodes by proximity to target positions
                const targets = Object.keys(snapshot.positions)
                    .filter((id) => idSet.has(id))
                    .map((id) => ({ pos: { x: snapshot.positions[id].x + dxFlow, y: snapshot.positions[id].y + dyFlow }, type: originalsInfo[id]?.type || '' }));
                setTimeout(() => {
                    const EPS = 1.0; // small tolerance in flow units
                    setNodes((prev) => {
                        // Deselect all, then select those near targets with matching type
                        return prev.map((n) => {
                            const p = (n as any).position || { x: 0, y: 0 };
                            const t = targets.find((t) => Math.abs(t.pos.x - p.x) <= EPS && Math.abs(t.pos.y - p.y) <= EPS && ((n as any).type || '') === t.type);
                            return t ? { ...n, selected: true } : { ...n, selected: false };
                        });
                    });
                }, 0);
            }
            groupDragSnapshotRef.current = null;
        };

        window.addEventListener('groupDragStart', onGroupDragStart as EventListener);
        window.addEventListener('groupDragEnd', onGroupDragEnd as EventListener);
        return () => {
            window.removeEventListener('groupDragStart', onGroupDragStart as EventListener);
            window.removeEventListener('groupDragEnd', onGroupDragEnd as EventListener);
        };
    }, [nodes, onDuplicateNode, setNodes]);

    // Listen for ImageNode file additions to append to node data
    useEffect(() => {
        const onAddFiles = (e: any) => {
            const { nodeId, images } = e.detail || {};
            if (!nodeId || !Array.isArray(images) || images.length === 0) return;
            setNodes(prev => prev.map(n => {
                if (n.id !== nodeId) return n;
                const existing = Array.isArray((n as any).data?.images) ? (n as any).data.images : [];
                return { ...n, data: { ...(n as any).data, images: [...existing, ...images] } } as any;
            }));
        };
        window.addEventListener('imageNodeAddFiles', onAddFiles);
        return () => window.removeEventListener('imageNodeAddFiles', onAddFiles);
    }, [setNodes]);

    // Update toolbar position when viewport changes (throttled)
    useEffect(() => {
        if (!showCombinedToolbar || selectedStickyNotes.length < 2) return;

        // Throttle viewport updates to prevent excessive re-renders
        const timeoutId = setTimeout(() => {
            const currentNodes = nodes.filter(node =>
                selectedStickyNotes.some(selected => selected.id === node.id)
            );

            if (currentNodes.length >= 2) {
                const centerX = currentNodes.reduce((sum, node) => sum + node.position.x, 0) / currentNodes.length;
                const centerY = currentNodes.reduce((sum, node) => sum + node.position.y, 0) / currentNodes.length;

                // Calculate position relative to viewport
                const adjustedX = (centerX * viewport.zoom) + viewport.x;
                const adjustedY = (centerY * viewport.zoom) + viewport.y;

                setCombinedToolbarPosition({ x: adjustedX, y: adjustedY });
            }
        }, 16); // ~60fps throttling

        return () => clearTimeout(timeoutId);
    }, [viewport, showCombinedToolbar, selectedStickyNotes, nodes]);

    // Keyboard: arrow nudge and Esc to clear multi-selection
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (!showCombinedToolbar || selectedStickyNotes.length < 2) return;
            const target = e.target as HTMLElement;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
            const stepScreen = e.shiftKey ? 10 : 1;
            const stepFlow = stepScreen / (viewport.zoom || 1);
            let dx = 0, dy = 0, handled = false;
            switch (e.key) {
                case 'ArrowLeft': dx = -stepFlow; handled = true; break;
                case 'ArrowRight': dx = stepFlow; handled = true; break;
                case 'ArrowUp': dy = -stepFlow; handled = true; break;
                case 'ArrowDown': dy = stepFlow; handled = true; break;
                case 'Escape':
                    handled = true;
                    setShowCombinedToolbar(false);
                    setSelectedStickyNotes([]);
                    setNodes((prev) => prev.map((n) => ({ ...n, selected: false })));
                    break;
            }
            if (handled) {
                e.preventDefault();
                if (dx !== 0 || dy !== 0) {
                    const idSet = new Set(selectedStickyNotes.map((s) => s.id));
                    setNodes((prev) => prev.map((n) => (idSet.has(n.id) ? { ...n, position: { x: (n as any).position.x + dx, y: (n as any).position.y + dy } } : n)));
                }
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [showCombinedToolbar, selectedStickyNotes, setNodes, viewport.zoom]);

    return (
        <Box
            ref={ref}
            sx={{
                width: "100%",
                height: "100%",
                // cursor: isCommentMode ? "url('/commentCursor.svg')" : "default",
                position: "relative",
                background: "#F2F2F3",
                overflow: "hidden" // Prevent container from creating scrollbars
            }}
        >
            <FileShareDialog />

            {/* Context Menu */}
            <CanvasContextMenu
                anchorPosition={contextMenuPosition}
                onClose={handleContextMenuClose}
                selectedNodes={selectedNodes}
                hasClipboard={hasClipboard}
                onCopy={handleContextMenuCopy}
                onCut={handleContextMenuCut}
                onPaste={handleContextMenuPaste}
                onDelete={handleContextMenuDelete}
                onGroup={handleContextMenuGroup}
                onUngroup={handleContextMenuUngroup}
                onDownload={handleContextMenuDownload}
                onWrapInSection={handleContextMenuWrapInSection}
            />


            {/* Alt/Option + drag copy mode indicator */}
            {isAltPressed && (
                <Box
                    sx={{
                        position: "absolute",
                        top: 20,
                        left: "50%",
                        transform: "translateX(-50%)",
                        zIndex: 1000,
                        backgroundColor: "rgba(93, 204, 191, 1)",
                        color: "white",
                        padding: "8px 16px",
                        borderRadius: 2,
                        fontSize: "12px",
                        fontWeight: 600,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        border: "2px solid white",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    📋 Alt/Option + Drag to Copy
                </Box>
            )}

            {/* Drag indicator */}
            {isDragging && (
                <Box
                    sx={{
                        position: "absolute",
                        top: 20,
                        right: 20,
                        zIndex: 1000,
                        backgroundColor: isNormalDrag ? "#4CAF50" : "#FF9800",
                        color: "white",
                        padding: "8px 16px",
                        borderRadius: 2,
                        fontSize: "12px",
                        fontWeight: 600,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        border: "2px solid white",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    {isNormalDrag ? "Moving Node" : "Creating Copy"}
                </Box>
            )}

            {/* Cursor-following ghost node - only show during Alt/Option drag */}
            {isDragging && dragStartNode && ghostPosition && isAltPressed && (
                <Box
                    sx={{
                        position: "fixed",
                        left: ghostPosition.x - (nodeDimensions?.width || 200) / 2,
                        top: ghostPosition.y - (nodeDimensions?.height || 100) / 2,
                        zIndex: 9999,
                        pointerEvents: "none",
                        opacity: 0.6,
                        filter: "blur(1px)",
                        transition: "none",
                        border: "2px dashed rgba(93, 204, 191, 1)",
                        borderRadius: 2,
                        backgroundColor: "rgba(255, 255, 255, 0.9)",
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        width: nodeDimensions?.width || 200,
                        height: nodeDimensions?.height || 100,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                    }}
                >
                    {/* Render actual node component based on type */}
                    {dragStartNode.type === 'stickyNote' && (
                        <Box
                            sx={{
                                width: "100%",
                                height: "100%",
                                backgroundColor: dragStartNode.data?.color || "#FBBF24",
                                borderRadius: 1,
                                padding: 2,
                                fontSize: "14px",
                                color: "#000",
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "flex-start",
                                textAlign: "left",
                                wordBreak: "break-word",
                            }}
                        >
                            {dragStartNode.data?.content || "Note"}
                        </Box>
                    )}

                    {dragStartNode.type === 'blankNode' && (
                        <Box
                            sx={{
                                width: "100%",
                                height: "100%",
                                backgroundColor: "#fff",
                                border: "2px solid #e0e0e0",
                                borderRadius: 1,
                                padding: 2,
                                fontSize: "14px",
                                color: "#000",
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "flex-start",
                                textAlign: "left",
                                wordBreak: "break-word",
                            }}
                        >
                            {dragStartNode.data?.title || "Blank"}
                        </Box>
                    )}

                    {dragStartNode.type === 'imageNode' && (
                        <Box
                            sx={{
                                width: "100%",
                                height: "100%",
                                backgroundColor: "#f5f5f5",
                                border: "2px solid #e0e0e0",
                                borderRadius: 1,
                                padding: 2,
                                fontSize: "14px",
                                color: "#000",
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "flex-start",
                                textAlign: "left",
                                wordBreak: "break-word",
                            }}
                        >
                            📷 {dragStartNode.data?.title || "Image"}
                        </Box>
                    )}

                    {dragStartNode.type === 'groupNode' && (
                        <Box
                            sx={{
                                width: "100%",
                                height: "100%",
                                backgroundColor: "#e3f2fd",
                                border: "2px solid #2196f3",
                                borderRadius: 1,
                                padding: 2,
                                fontSize: "14px",
                                color: "#000",
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "flex-start",
                                textAlign: "left",
                                wordBreak: "break-word",
                            }}
                        >
                            📁 {dragStartNode.data?.title || "Group"}
                        </Box>
                    )}

                    {/* Fallback for other node types */}
                    {!['stickyNote', 'blankNode', 'imageNode', 'groupNode'].includes(dragStartNode.type || '') && (
                        <Box
                            sx={{
                                width: "100%",
                                height: "100%",
                                backgroundColor: "#f5f5f5",
                                border: "2px solid #e0e0e0",
                                borderRadius: 1,
                                padding: 2,
                                fontSize: "14px",
                                color: "#000",
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "flex-start",
                                textAlign: "left",
                                wordBreak: "break-word",
                            }}
                        >
                            {dragStartNode.data?.title || dragStartNode.type || "Node"}
                        </Box>
                    )}
                </Box>
            )}

            {/* {isCommentMode && (
          <Box
            sx={{
              position: "absolute",
              top: 20,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 1000,
              backgroundColor: "#ff6b35",
              color: "white",
              padding: "12px 24px",
              borderRadius: 3,
              fontSize: "14px",
              fontWeight: 600,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              border: "2px solid white",
            }}
          >
            🗨️ Click anywhere to add a comment
          </Box>
        )} */}
            <GlobalStyles
                styles={{
                    ".react-flow__selection": {
                        border: "1px solid #2979ff",
                        backgroundColor: "rgba(41, 121, 255, 0.1)",
                        borderRadius: "4px",
                    },
                    // Alt/Option + drag copy mode indicator
                    ...(isAltPressed && {
                        ".react-flow__node": {
                            cursor: "copy !important",
                            "&:hover": {
                                transform: "scale(1) !important",
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                border: "2px solid rgba(93, 204, 191, 1) !important",
                            }
                        }
                    }),
                    ".react-flow__pane": {
                        cursor: isShapeToolActive || isTableToolActive
                            ? "crosshair !important"
                            : isCommentMode
                                ? "url('/commentCursor.svg') , auto !important"
                                : isTextToolActive
                                    ? "text"
                                    : isSelectionMode
                                        ? "default"
                                        : isDragging
                                            ? (isNormalDrag ? "grabbing" : "copy")
                                            : isAltPressed
                                                ? "copy"
                                                : "grab",
                    },
                    ".react-flow__node": {
                        cursor: "pointer",
                        boxShadow: 'none !important',
                    },
                    ".react-flow__node-shapeNode": {
                        border: 'none !important',
                        background: 'transparent !important',
                        boxShadow: 'none !important',
                    },
                    ".react-flow__node-shapeNode:hover": {
                        boxShadow: 'none !important',
                        border: 'none !important',
                    },
                    ".react-flow__node-shapeNode.selected": {
                        boxShadow: 'none !important',
                        border: 'none !important',
                    },
                    ".react-flow__node[data-id*='text-']": {
                        backgroundColor: "transparent !important",
                        boxShadow: "none !important",
                        border: "none !important",
                        borderRadius: "0 !important",
                        padding: "0 !important",
                        margin: "0 !important",
                    },
                    ".text-node-container": {
                        backgroundColor: "transparent !important",
                        boxShadow: "none !important",
                        border: "none !important",
                        padding: "0 !important",
                        margin: "0 !important",
                    },
                    /* Removed overly aggressive reset that hid toolbar backgrounds */
                    ".react-flow__handle": {
                        opacity: "1 !important",
                        visibility: "visible !important",
                        pointerEvents: "auto !important",
                    },
                    ".react-flow__edge": {
                        strokeDasharray: "none !important",
                    },
                    ".react-flow__node:hover": {
                        boxShadow: 'none !important',
                    },
                    ".react-flow__node[data-id*='text-']:hover": {
                        backgroundColor: "transparent !important",
                        boxShadow: "none !important",
                    },
                    ".react-flow__node.selected": {
                        border: "2px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "inherit !important",
                    },
                    ".react-flow__node.selected:hover": {
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        transition: "none !important",
                    },
                    /* More specific selectors to ensure the border appears */
                    ".react-flow__node[data-id].selected": {
                        border: "1.5px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "inherit !important",
                    },
                    ".react-flow__node[data-id].selected:hover": {
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        transition: "none !important",
                    },
                    // Remove selection border for doc nodes - override all selection styles
                    ".react-flow__node:has(.doc-node-wrapper).selected": {
                        border: "none !important",
                        boxShadow: 'none !important',
                    },
                    ".react-flow__node[data-id]:has(.doc-node-wrapper).selected": {
                        border: "none !important",
                        boxShadow: 'none !important',
                    },
                    ".react-flow__node:has(.doc-node-wrapper).selected:hover": {
                        border: "none !important",
                        boxShadow: 'none !important',
                    },
                    /* Target specific node types based on actual ID patterns */
                    ".react-flow__node[data-id*='file-'].selected, .react-flow__node[data-id*='batch-'].selected, .react-flow__node[data-id*='image-'].selected": {
                        border: "1.5px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "16px !important",
                    },
                    ".react-flow__node[data-id*='blank-node-'].selected, .react-flow__node[data-id*='pasted-'].selected": {
                        border: "1.5px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "16px !important",
                    },
                    ".react-flow__node[data-id*='blank-node-']": {
                        borderRadius: "10px !important",
                    },
                    ".react-flow__node[data-id*='sticky-'].selected": {
                        border: "1.5px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "10px !important",
                    },
                    ".react-flow__node[data-id*='sticky-']": {
                        borderRadius: "8px !important",
                    },
                    ".react-flow__node[data-id*='node-'].selected": {
                        border: "1.5px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "15px !important",
                    },
                    ".react-flow__node[data-id*='comment-'].selected": {
                        border: "1.5px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "8px !important",
                    },
                    ".react-flow__node[data-id*='text-'].selected": {
                        border: "2px solid #22C55E !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "0px !important",
                        backgroundColor: "transparent !important",
                    },
                    ".react-flow__node[data-id*='group-'].selected, .react-flow__node[data-id*='section-'].selected": {
                        border: "1.5px solid rgba(93, 204, 191, 1) !important",
                        boxShadow: 'none !important',
                        transform: "scale(1)",
                        transition: "none",
                        borderRadius: "12px !important",
                    },
                    ".react-flow__node.dragging": {
                        transition: "none !important",
                        transform: "scale(1)",
                        zIndex: "1000",
                        willChange: "transform",
                    },
                    ".react-flow__node.dragging *": {
                        transition: "none !important",
                        willChange: "transform",
                    },
                    // Hide toolbar when sticky note is being dragged
                    ".sticky-note-dragging .MuiBox-root:has([role='toolbar'])": {
                        display: "none !important",
                    },
                    ".sticky-note-dragging [data-toolbar]": {
                        display: "none !important",
                    },
                    // Disable transitions during resizing to avoid jitter
                    ".sticky-note-resizing, .sticky-note-resizing *": {
                        transition: "none !important",
                        animation: "none !important",
                        filter: "none !important",
                        backdropFilter: "none !important",
                        willChange: "auto !important",
                    },
                    ".react-flow__node:has(.sticky-note-resizing) *": {
                        transition: "none !important",
                        animation: "none !important",
                        filter: "none !important",
                        backdropFilter: "none !important",
                        willChange: "auto !important",
                    },
                    // More specific targeting for toolbar hiding
                    ".react-flow__node[data-id*='sticky-'].dragging [data-toolbar]": {
                        display: "none !important",
                    },
                    // Force hide toolbar during drag operations
                    ".react-flow__node[data-id*='sticky-'] [data-toolbar]": {
                        transition: "opacity 0.1s ease-out !important",
                    },
                    ".react-flow__viewport": {
                        overflow: "visible !important",
                    },
                    ".react-flow__renderer": {
                        overflow: "visible !important",
                    },
                    /* Ensure shape nodes never show container borders or shadows (even when selected) */
                    ".react-flow__node-shapeNode, .react-flow__node-shapeNode:hover, .react-flow__node-shapeNode.selected": {
                        border: 'none !important',
                        boxShadow: 'none !important',
                        background: 'transparent !important',
                    },
                }}
            />
            <ReactFlowProvider>
                <div style={{ height: "100%", width: "100%", overflow: "hidden" }}>
                    {isSelectionMode ? (
                        <CustomSelection>
                            <ReactFlow
                                nodes={nodes}
                                edges={edges}
                                onNodesDelete={handleNodesDelete}
                                onEdgesDelete={handleEdgesDelete}
                                onConnect={onConnect}
                                onNodesChange={onNodesChange}
                                onViewportChange={onViewportChange}
                                onPaneClick={handlePaneClick}
                                onPaneContextMenu={handleContextMenu}
                                onNodeContextMenu={handleNodeContextMenu}
                                onDoubleClick={(event) => {
                                    // Disable double-click zoom functionality
                                    event.preventDefault();
                                    event.stopPropagation();
                                }}
                                nodeTypes={stableNodeTypesRef.current}
                                edgeTypes={edgeTypes}
                                nodesDraggable={true}
                                deleteKeyCode={["Backspace", "Delete"]}
                                selectionOnDrag={false}
                                multiSelectionKeyCode={["Shift"]}
                                selectionKeyCode={["Meta", "Control", "Shift"]}
                                nodesFocusable={true}
                                elementsSelectable={true}
                                proOptions={{ hideAttribution: true }}
                                attributionPosition="bottom-left"
                                panOnDrag={false}
                                panOnScroll={true}
                                fitView={false}
                                minZoom={0}
                                maxZoom={4}
                                zoomOnScroll={true}
                                zoomOnPinch={true}
                                zoomOnDoubleClick={false}
                                defaultViewport={{ x: 0, y: 0, zoom: 1 }}
                                nodeOrigin={[0.5, 0.5]}
                                snapToGrid={false}
                                snapGrid={[15, 15]}
                                onlyRenderVisibleElements={false}
                                elevateNodesOnSelect={false}
                                elevateEdgesOnSelect={false}
                                preventScrolling={false}
                                style={{
                                    cursor: isShapeToolActive || isTableToolActive ? 'crosshair !important' : 'default'
                                }}
                                onMouseDown={isShapeToolActive ? onShapeMouseDown : undefined}
                                onMouseMove={isShapeToolActive ? onShapeMouseMove : undefined}
                                onMouseUp={isShapeToolActive ? onShapeMouseUp : undefined}
                            >
                                <BottomControls isAssistantOpen={isAssistantOpen} isLiabraryOpen={isLiabraryOpen} />
                                {!isChatFullScreen && <BeforeAssistant isLiabraryOpen={isLiabraryOpen} isAssistantOpen={isAssistantOpen} onPromptSubmit={onPromptSubmit} />}
                                <Background />
                            </ReactFlow>
                        </CustomSelection>
                    ) : (
                        <ReactFlow
                            nodes={nodes}
                            edges={edges}
                            onNodesDelete={handleNodesDelete}
                            onEdgesDelete={handleEdgesDelete}
                            onConnect={onConnect}
                            onNodesChange={onNodesChange}
                            onViewportChange={onViewportChange}
                            onPaneClick={handlePaneClick}
                            onPaneContextMenu={handleContextMenu}
                            onNodeContextMenu={handleNodeContextMenu}
                            onDoubleClick={(event) => {
                                // Disable double-click zoom functionality
                                event.preventDefault();
                                event.stopPropagation();
                            }}
                            nodeTypes={stableNodeTypesRef.current}
                            edgeTypes={edgeTypes}
                            nodesDraggable={false}
                            deleteKeyCode={["Backspace", "Delete"]}
                            selectionOnDrag={false}
                            multiSelectionKeyCode={["Shift"]}
                            selectionKeyCode={["Meta", "Control", "Shift"]}
                            nodesFocusable={true}
                            elementsSelectable={true}
                            proOptions={{ hideAttribution: true }}
                            attributionPosition="bottom-left"
                            panOnDrag={true}
                            panOnScroll={true}
                            fitView={false}
                            minZoom={0}
                            maxZoom={4}
                            zoomOnScroll={true}
                            zoomOnPinch={true}
                            zoomOnDoubleClick={false}
                            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
                            nodeOrigin={[0.5, 0.5]}
                            snapToGrid={false}
                            snapGrid={[15, 15]}
                            onlyRenderVisibleElements={false}
                            elevateNodesOnSelect={false}
                            elevateEdgesOnSelect={false}
                            preventScrolling={false}
                            style={{
                                cursor: isShapeToolActive ? 'crosshair !important' : 'default'
                            }}
                            onMouseDown={isShapeToolActive ? onShapeMouseDown : undefined}
                            onMouseMove={isShapeToolActive ? onShapeMouseMove : undefined}
                            onMouseUp={isShapeToolActive ? onShapeMouseUp : undefined}
                        >
                            <BottomControls isAssistantOpen={isAssistantOpen} isLiabraryOpen={isLiabraryOpen} />
                            {!isChatFullScreen && <BeforeAssistant isLiabraryOpen={isLiabraryOpen} isAssistantOpen={isAssistantOpen} onPromptSubmit={onPromptSubmit} />}
                            <Background />
                        </ReactFlow>
                    )}
                    {/* Group selection overlay (outer border + scaling handles) inside provider for useReactFlow */}
                    {showCombinedToolbar && selectedStickyNotes.length >= 2 && (
                        <GroupSelectionOverlay
                            selectedIds={selectedStickyNotes.map((s) => s.id)}
                            onApplyResize={(updates) => {
                                setNodes((prev) =>
                                    prev.map((n) => {
                                        const u = updates.find((up) => up.id === n.id);
                                        if (!u) return n;
                                        return {
                                            ...n,
                                            position: u.position,
                                            data: {
                                                ...n.data,
                                                width: u.width,
                                                height: u.height,
                                            },
                                        };
                                    })
                                );
                            }}
                            onRectChange={(r) => {
                                if (!r) return;
                                const nx = r.left + r.width / 2;
                                const ny = Math.max(8, r.top - 60);
                                const prev = combinedToolbarPosRef.current;
                                if (Math.abs(prev.x - nx) > 0.5 || Math.abs(prev.y - ny) > 0.5) {
                                    combinedToolbarPosRef.current = { x: nx, y: ny };
                                    setCombinedToolbarPosition({ x: nx, y: ny });
                                }
                            }}
                            onResizeStateChange={(resizing) => setIsGroupResizing(resizing)}
                            onOverlayContextMenu={handleOverlayContextMenu}
                            overlayToolbar={
                                !isGroupResizing ? (
                                    <CombinedStickyNoteToolbar
                                        selectedStickyNotes={selectedStickyNotes}
                                        onBulkColorChange={handleBulkColorChange}
                                        onBulkFontFamilyChange={handleBulkFontFamilyChange}
                                        onBulkFontSizeChange={handleBulkFontSizeChange}
                                        onBulkFormattingChange={handleBulkFormattingChange}
                                        onBulkListChange={handleBulkListChange}
                                        onBulkDelete={handleBulkDelete}
                                        onBulkCopy={handleBulkCopy}
                                        onBulkCut={handleBulkCut}
                                        onBulkPaste={handleBulkPaste}
                                        onBulkDownload={handleBulkDownload}
                                        onBulkComment={handleBulkComment}
                                        stickToOverlay
                                    />
                                ) : null
                            }
                        />
                    )}
                {/* Comment System */}
                {commentSystem}
                </div>
            </ReactFlowProvider>
        </Box>
    );
});

InternalCanvasArea.displayName = 'InternalCanvasArea';

export default InternalCanvasArea;
