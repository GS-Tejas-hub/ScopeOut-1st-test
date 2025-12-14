import "@xyflow/react/dist/style.css";
import React, { useCallback, useMemo, useEffect } from 'react';
import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
    Node,
    Edge,
    Connection,
    NodeChange,
    EdgeChange,
    applyNodeChanges,
    applyEdgeChanges,
    ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Box } from '@mui/material';
import MindMapNode from './MindMapNode';
import MindMapEdge from './MindMapEdge';

/**
 * MindMapCanvas Props Interface
 */
interface MindMapCanvasProps {
    initialNodes?: Node<any>[];
    initialEdges?: Edge[];
    onNodesChange?: (changes: NodeChange[]) => void;
    onEdgesChange?: (changes: EdgeChange[]) => void;
    onNodeCreate?: (node: Node<any>) => void;
    onEdgeCreate?: (edge: Edge) => void;
}

/**
 * MindMapCanvas Component
 * 
 * Main React Flow canvas component for mind map functionality.
 * Features:
 * - Custom mind map nodes with resizing and connectors
 * - Smooth curved edges between nodes
 * - Auto-positioning of new nodes based on parent direction
 * - Grid background with snap-to-grid
 * - Controls and minimap
 * - Keyboard shortcuts (Delete key for node/edge deletion)
 * 
 * @param initialNodes - Initial nodes to display on the canvas
 * @param initialEdges - Initial edges to display on the canvas
 * @param onNodesChange - Callback when nodes change
 * @param onEdgesChange - Callback when edges change
 * @param onNodeCreate - Callback when a new node is created
 * @param onEdgeCreate - Callback when a new edge is created
 */
const MindMapCanvas: React.FC<MindMapCanvasProps> = ({
    initialNodes = [],
    initialEdges = [],
    onNodesChange: externalOnNodesChange,
    onEdgesChange: externalOnEdgesChange,
    onNodeCreate,
    onEdgeCreate,
}) => {
    /**
     * Default initial node if none provided
     * Creates a root "Central Idea" node in the center of the viewport
     */
    const defaultInitialNodes: Node<any>[] = useMemo(
        () =>
            initialNodes.length > 0
                ? initialNodes
                : [
                      {
                          id: 'root-1',
                          type: 'mindMapNode',
                          position: { x: 400, y: 300 },
                          data: { label: 'Central Idea', bgColor: '#FFFFFF', textBold: false, textUnderline: false },
                      },
                  ],
        [initialNodes]
    );

    // State management for nodes and edges
    const [nodes, setNodes, onNodesChange] = useNodesState(defaultInitialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

    /**
     * Register custom node and edge types
     * This tells React Flow to use our custom components
     */
    const nodeTypes = useMemo(
        () => ({
            mindMapNode: MindMapNode,
        }),
        []
    );

    const edgeTypes = useMemo(
        () => ({
            default: MindMapEdge,
            smoothstep: MindMapEdge,
            step: MindMapEdge,
        }),
        []
    );

    /**
     * Handle node changes (drag, resize, select, etc.)
     * Calls external callback if provided
     */
    const handleNodesChange = useCallback(
        (changes: NodeChange[]) => {
            setNodes((nds: Node<any>[]) => {
                const updatedNodes = applyNodeChanges(changes, nds);
                if (externalOnNodesChange) {
                    externalOnNodesChange(changes);
                }
                return updatedNodes;
            });
        },
        [setNodes, externalOnNodesChange]
    );

    // Update a node's data by id
    const updateNodeData = useCallback((nodeId: string, patch: Record<string, any>) => {
        setNodes((nds: Node<any>[]) => nds.map((n) => n.id === nodeId ? ({ ...n, data: { ...n.data, ...patch } }) : n));
    }, [setNodes]);

    // Delete a node and its connected edges
    const deleteNodeById = useCallback((nodeId: string) => {
        setNodes((nds: Node<any>[]) => nds.filter((n) => n.id !== nodeId));
        setEdges((eds: Edge[]) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
    }, [setNodes, setEdges]);

    // Update all outgoing edges style for a node
    const updateEdgesForNode = useCallback((nodeId: string, style: 'solid' | 'dashed') => {
        // persist on node for future new edges
        updateNodeData(nodeId, { edgeStyle: style });
        setEdges((eds: Edge[]) => eds.map((e) => e.source === nodeId ? ({
            ...e,
            animated: false,
            style: style === 'dashed' ? { ...(e.style || {}), strokeDasharray: '5,5' } : { ...(e.style || {}), strokeDasharray: 'none' }
        }) : e));
    }, [setEdges, updateNodeData]);

    /**
     * Handle edge changes (connect, delete, etc.)
     * Calls external callback if provided
     */
    const handleEdgesChange = useCallback(
        (changes: EdgeChange[]) => {
            setEdges((eds: Edge[]) => {
                const updatedEdges = applyEdgeChanges(changes, eds);
                if (externalOnEdgesChange) {
                    externalOnEdgesChange(changes);
                }
                return updatedEdges;
            });
        },
        [setEdges, externalOnEdgesChange]
    );

    /**
     * Handle manual edge connection (drag from handle to handle)
     */
    const onConnect = useCallback(
        (connection: Connection) => {
            // Attempt to inherit edge style from source node if available
            const sourceNode = nodes.find((n) => n.id === connection.source);
            const sourceStyle = (sourceNode?.data as any)?.edgeStyle as 'solid' | 'dashed' | undefined;
            const style = sourceStyle === 'dashed' ? { strokeDasharray: '5,5' } : {};
            const newEdge: Edge = {
                ...connection,
                id: `edge-${connection.source}-${connection.target}-${Date.now()}`,
                type: 'mindMapEdge',
                animated: false,
                style,
            };
            setEdges((eds: Edge[]) => {
                const updatedEdges = addEdge(newEdge, eds);
                if (onEdgeCreate) {
                    onEdgeCreate(newEdge);
                }
                return updatedEdges;
            });
        },
        [setEdges, onEdgeCreate, nodes]
    );

    /**
     * Calculate new node position based on parent node and direction
     * 
     * @param parentNode - The parent node to branch from
     * @param direction - Direction to create the new node (top, right, bottom, left)
     * @returns New position for the child node
     */
    const calculateNewNodePosition = (
        parentNode: Node<any>,
        direction: 'top' | 'right' | 'bottom' | 'left'
    ): { x: number; y: number } => {
        const spacing = 250; // Distance between parent and child nodes

        switch (direction) {
            case 'top':
                return {
                    x: parentNode.position.x,
                    y: parentNode.position.y - spacing,
                };
            case 'right':
                return {
                    x: parentNode.position.x + spacing,
                    y: parentNode.position.y,
                };
            case 'bottom':
                return {
                    x: parentNode.position.x,
                    y: parentNode.position.y + spacing,
                };
            case 'left':
                return {
                    x: parentNode.position.x - spacing,
                    y: parentNode.position.y,
                };
            default:
                return {
                    x: parentNode.position.x + spacing,
                    y: parentNode.position.y,
                };
        }
    };

    /**
     * Create a new child node in the specified direction
     * This is called when a connector button is clicked
     * 
     * @param parentId - ID of the parent node
     * @param direction - Direction to create the new node
     */
    const handleCreateNode = useCallback(
        (parentId: string, direction: 'top' | 'right' | 'bottom' | 'left') => {
            const parentNode = nodes.find((node: Node<any>) => node.id === parentId);
            if (!parentNode) return;

            // Calculate new node position
            const newPosition = calculateNewNodePosition(parentNode, direction);

            // Create new node
            const newNodeId = `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const newNode: Node<any> = {
                id: newNodeId,
                type: 'mindMapNode',
                position: newPosition,
                data: {
                    label: 'New Node',
                    edges: edges,
                    onCreateNode: handleCreateNode,
                    bgColor: '#FFFFFF',
                    textBold: false,
                    textUnderline: false,
                    edgeStyle: (parentNode.data as any)?.edgeStyle ?? 'solid',
                    onUpdateNode: (id: string, patch: Record<string, any>) => updateNodeData(id, patch),
                    onDeleteNode: (id: string) => deleteNodeById(id),
                    onSetEdgeStyle: (id: string, style: 'solid' | 'dashed') => updateEdgesForNode(id, style),
                },
            };

            // Create new edge connecting parent to child
            const newEdge: Edge = {
                id: `edge-${parentId}-${newNodeId}`,
                source: parentId,
                target: newNodeId,
                sourceHandle: direction,
                type: 'smoothstep',
                animated: false,
                style: (parentNode.data as any)?.edgeStyle === 'dashed' ? { strokeDasharray: '5,5' } : {},
            };

            // Update nodes and edges
            setNodes((nds: Node<any>[]) => {
                // Update all nodes to include the new edges array
                const updatedNodes = nds.map((node: Node<any>) => ({
                    ...node,
                    data: {
                        ...node.data,
                        edges: [...edges, newEdge],
                        onCreateNode: handleCreateNode,
                    },
                }));
                return [...updatedNodes, newNode];
            });

            setEdges((eds: Edge[]) => {
                const updatedEdges = [...eds, newEdge];
                if (onEdgeCreate) {
                    onEdgeCreate(newEdge);
                }
                return updatedEdges;
            });

            if (onNodeCreate) {
                onNodeCreate(newNode);
            }
        },
        [nodes, edges, setNodes, setEdges, onNodeCreate, onEdgeCreate, calculateNewNodePosition]
    );

    /**
     * Update all nodes with the latest edges array and createNode callback
     * This ensures nodes always have access to current edges and can create new nodes
     */
    useEffect(() => {
        setNodes((nds: Node<any>[]) =>
            nds.map((node: Node<any>) => ({
                ...node,
                data: {
                    ...node.data,
                    edges: edges,
                    onCreateNode: handleCreateNode,
                    onUpdateNode: (id: string, patch: Record<string, any>) => updateNodeData(id, patch),
                    onDeleteNode: (id: string) => deleteNodeById(id),
                    onSetEdgeStyle: (id: string, style: 'solid' | 'dashed') => updateEdgesForNode(id, style),
                    bgColor: (node.data as any)?.bgColor ?? '#FFFFFF',
                    textBold: (node.data as any)?.textBold ?? false,
                    textUnderline: (node.data as any)?.textUnderline ?? false,
                    edgeStyle: (node.data as any)?.edgeStyle ?? 'solid',
                },
            }))
        );
    }, [edges, handleCreateNode, setNodes, updateNodeData]);

    /**
     * Handle keyboard shortcuts
     * Delete key removes selected nodes and edges
     */
    React.useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Delete' || event.key === 'Backspace') {
                const selectedNodes = nodes.filter((node) => node.selected);
                const selectedEdges = edges.filter((edge) => edge.selected);

                if (selectedNodes.length > 0) {
                    setNodes((nds) => nds.filter((node) => !node.selected));
                    // Also remove edges connected to deleted nodes
                    setEdges((eds) =>
                        eds.filter(
                            (edge) =>
                                !selectedNodes.find((n) => n.id === edge.source) &&
                                !selectedNodes.find((n) => n.id === edge.target)
                        )
                    );
                }

                if (selectedEdges.length > 0) {
                    setEdges((eds) => eds.filter((edge) => !edge.selected));
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [nodes, edges, setNodes, setEdges]);

    return (
        <Box
            sx={{
                width: '100%',
                height: '100%',
                background: '#fafafa',
            }}
        >
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                fitView
                snapToGrid={true}
                snapGrid={[20, 20]}
                deleteKeyCode={['Delete', 'Backspace']}
                multiSelectionKeyCode={['Shift']}
                selectionOnDrag={true}
                nodesDraggable={true}
                nodesConnectable={true}
                elementsSelectable={true}
                defaultEdgeOptions={{
                    type: 'smoothstep',
                    animated: false,
                }}
            >
                {/* Background grid */}
                <Background color="#e0e0e0" gap={20} size={1} />

                {/* Mini map for navigation */}
                <MiniMap
                    nodeColor="#2B776E"
                    maskColor="rgba(0, 0, 0, 0.1)"
                    style={{
                        background: '#fafafa',
                        border: '1px solid #e0e0e0',
                    }}
                />

                {/* Controls for zoom and fit view */}
                <Controls
                    style={{
                        background: 'white',
                        border: '1px solid #e0e0e0',
                    }}
                />
            </ReactFlow>
        </Box>
    );
};

/**
 * MindMapCanvasWithProvider Component
 * 
 * Wraps MindMapCanvas with ReactFlowProvider
 * This is required for React Flow to work properly
 */
const MindMapCanvasWithProvider: React.FC<MindMapCanvasProps> = (props) => {
    return (
        <ReactFlowProvider>
            <MindMapCanvas {...props} />
        </ReactFlowProvider>
    );
};

export default MindMapCanvasWithProvider;

