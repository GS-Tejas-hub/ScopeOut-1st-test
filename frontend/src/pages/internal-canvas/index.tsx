import { useRef, useState, useEffect, useCallback, ChangeEvent } from 'react';
import { Alert, AlertColor, Box, CircularProgress, CssBaseline, IconButton, Snackbar, Typography } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import InternalCanvasTopBar from '../../components/InternalCanvas/TopBar';
import InternalCanvasLeftControls from '../../components/InternalCanvas/LeftControls';
import TextTool from '../../components/InternalCanvas/TextTool';
import TextNode from '../../components/InternalCanvas/TextNode';
import ShapeNode from '../../components/InternalCanvas/ShapeNode';
import ShapeCursorPreview from '../../components/InternalCanvas/ShapeCursorPreview';
import { MindMapNode } from '../../components/InternalCanvas/MindMap';
import { useCanvasStore } from '../../store';
import { createProject, getProjectById, updateProjectById, autoSaveCanvas } from '../../api/projects';
import Assistant from '../../components/BlankCanvas/Assistant/Assistant';
import BeforeAssistant from '../../components/BlankCanvas/BeforeAssistant';
import InputFooter from '../../components/BlankCanvas/Assistant/InputFooter';
import { Close } from '@mui/icons-material';
import { useUser } from '../../context/UserContext';
import { useAutoSave } from '../../hooks/useAutoSave';
import CardNode from '../../components/BlankCanvas/CardNode';
import ImageNode from '../../components/BlankCanvas/ImageNode';
import BlankNode from '../../components/BlankCanvas/BlankNode';
import StickyNoteWrapper from '../../components/BlankCanvas/StickyNoteWrapper';
import SimpleCardNode from '../../components/BlankCanvas/CardNode';
import GroupNode from '../../components/BlankCanvas/GroupNode';
import InternalCanvasArea from '../../components/InternalCanvas/CanvasArea';
import { getKeyboardModifier } from '../../utils/functions';
import { useImmediateAutoSave } from '../../hooks/useImmediateAutoSave';
import { captureCanvasScreenshot } from '../../utils/canvasCapture';
import VoiceAssistant from '../../components/BlankCanvas/Assistant/VoiceAssistant';
import { CommentSystem, Comment } from "../../components/BlankCanvas/Comments";
import { registerTableNode } from '../../components/InternalCanvas/registerTableNode';
import { registerDocNode } from '../../components/InternalCanvas/Doc/registerDocNode';
import { nanoid } from 'nanoid';
import "../../styles/commentCursor.css";

// Register the custom nodes
const nodeTypes: any = {
    cardNode: CardNode,
    stickyNote: StickyNoteWrapper,
    imageNode: ImageNode,
    blankNode: BlankNode,
    groupNode: GroupNode,
    textNode: TextNode,
    shapeNode: ShapeNode,
    mindMapNode: MindMapNode,
    ...registerTableNode(),
    ...registerDocNode(),
};


const InternalCanvasPage = () => {
    // Get the appropriate keyboard modifier based on OS
    const keyboardModifier = getKeyboardModifier();

    const {
        isChatFullScreen,
        isVoiceChatOpen,
        setIsChatFullScreen,
        setIsVoiceChatOpen,
        selectedElement,
        setSelectedElement,
        aiContext,
        setAiContext,
    } = useUser();

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const nodeId = searchParams.get('nodeId');
    const nodeName = searchParams.get('nodeName') || 'Problem Statement';
    const _projectId = searchParams.get('projectId');

    // Load canvas name from localStorage or URL parameter
    const savedCanvasName = _projectId ? localStorage.getItem(`canvas-name-${_projectId}`) : null;
    const canvasName = searchParams.get('canvasName') || savedCanvasName || 'Untitled';

    const canvasElementRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [model, setModel] = useState("");
    const [isAssistantOpen, setIsAssistantOpen] = useState(false);
    const [currentPrompt, setCurrentPrompt] = useState<string>('');
    const [nodes, setNodes] = useState<Node<any>[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [isCommentMode, setIsCommentMode] = useState(false);
    const [clipboardContent, setClipboardContent] = useState<any>(null);
    const [, setEditingStickyNotes] = useState<Set<string>>(new Set());
    // Comment system state
    const [comments, setComments] = useState<Comment[]>([]);
    const [triggerCommentMode, setTriggerCommentMode] = useState(false);
    const [commentClickPosition, setCommentClickPosition] = useState<{ x: number; y: number } | null>(null);

    // Text tool state
    const [isTextToolActive, setIsTextToolActive] = useState(false);
    const [textToolPosition, setTextToolPosition] = useState({ x: 0, y: 0 });

    // Shape tool state
    const [isShapeToolActive, setIsShapeToolActive] = useState(false);
    const [selectedShapeType, setSelectedShapeType] = useState<'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line'>('rectangle');
    
    // Table tool state
    const [isTableToolActive, setIsTableToolActive] = useState(false);
    // Doc tool state
    const [isDocToolActive, setIsDocToolActive] = useState(false);
    const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawStartPosition, setDrawStartPosition] = useState({ x: 0, y: 0 });
    const [drawCurrentPosition, setDrawCurrentPosition] = useState({ x: 0, y: 0 });
    const [previewSize, setPreviewSize] = useState({ width: 250, height: 250 });

    // Project state management
    const [projectId, setProjectId] = useState<string | null>(_projectId);
    const [projectName, setProjectName] = useState("Untitled");
    const [isProjectCreated, setIsProjectCreated] = useState(false);
    const [isLoadingProject, setIsLoadingProject] = useState(false);

    // Auto-save status (internal tracking only)
    const [, setAutoSaveStatus] = useState<'saving' | 'saved' | 'error' | 'idle'>('idle');

    // Notification state
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');
    const [notificationSeverity, setNotificationSeverity] = useState<AlertColor>('success');

    const isCreatingProjectRef = useRef(false);
    const isManualSaveRef = useRef(false);


    // Comprehensive notification handler for manual saves only
    const handleAutoSaveNotification = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
        console.log('Auto-save notification:', message, severity);
        setNotificationMessage(message);
        setNotificationSeverity(severity);
        setNotificationOpen(true);
    };

    // Handle notification close
    const handleNotificationClose = () => {
        setNotificationOpen(false);
    };

    // Silent background auto-save (no notifications)
    useAutoSave({
        projectId,
        nodes,
        edges,
        isEnabled: isProjectCreated,
        debounceMs: 3000,
        canvasElementRef,
    });

    // Manual save hook for Ctrl/Cmd+S with notifications
    const { triggerAutoSave } = useImmediateAutoSave({
        projectId,
        nodes,
        edges,
        isEnabled: isProjectCreated,
        debounceMs: 1000, // Faster for manual saves
        canvasElementRef,
        onNotification: (message, severity) => {
            // Only show notifications for manual saves or errors
            if (isManualSaveRef.current || severity === 'error') {
                handleAutoSaveNotification(message, severity);
            } else {
                console.log('Silent save:', message, severity);
            }
        },
        onStatusChange: (status) => {
            setAutoSaveStatus(status);
            // Only show status notifications for manual saves
            if (isManualSaveRef.current) {
                if (status === 'saving') {
                    handleAutoSaveNotification('Saving...', 'info');
                } else if (status === 'saved') {
                    handleAutoSaveNotification('Saved successfully', 'success');
                    isManualSaveRef.current = false; // Reset flag after successful save
                } else if (status === 'error') {
                    handleAutoSaveNotification('Save failed', 'error');
                    isManualSaveRef.current = false; // Reset flag after error
                }
            } else {
                // Silent saves - just log
                console.log('Silent save status:', status);
                if (status === 'saved' || status === 'error') {
                    isManualSaveRef.current = false; // Ensure flag is reset
                }
            }
        }
    });

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setIsAssistantOpen((prev) => !prev);
                setIsVoiceChatOpen(false);
            }

            // Handle Ctrl+S (Windows/Linux) or Cmd+S (Mac) for manual save
            const isMac = keyboardModifier === 'Cmd';
            if ((isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                isManualSaveRef.current = true; // Set flag to show notifications
                triggerAutoSave('immediate'); // Manual save only
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [triggerAutoSave]);

    // Ensure sticky notes loaded from storage have toolbar handlers
    useEffect(() => {
        const needsAttach = nodes.some(n => n.type === 'stickyNote' && (!n.data?.onPasteAtNode || !n.data?.onDownloadNode || !n.data?.onAddCommentAtNode));
        if (!needsAttach) return;
        setNodes(prev => prev.map(n => {
            if (n.type !== 'stickyNote') return n;
            const data = n.data || {};
            return {
                ...n,
                data: {
                    ...data,
                    onDelete: data.onDelete || handleDeleteNode,
                    onColorChange: data.onColorChange || handleStickyNoteColorChange,
                    onContentChange: data.onContentChange || ((id: string, content: string) => {
                        setNodes(p => p.map(node => node.id === id ? { ...node, data: { ...node.data, content } } : node));
                    }),
                    onEditingChange: data.onEditingChange || handleStickyNoteEditingChange,
                    onSelectionChange: data.onSelectionChange || handleStickyNoteSelectionChange,
                    onCopyNode: data.onCopyNode || handleStickyNoteCopy,
                    onCutNode: data.onCutNode || handleStickyNoteCut,
                    onPasteAtNode: data.onPasteAtNode || ((targetId: string) => handleStickyNotePasteAtNode(targetId)),
                    onDownloadNode: data.onDownloadNode || ((targetId: string) => handleStickyNoteDownload(targetId)),
                    onAddCommentAtNode: data.onAddCommentAtNode || ((targetId: string) => handleStickyNoteAddComment(targetId)),
                }
            };
        }));
    }, [nodes]);

    // Load existing project if projectId is provided in URL
    useEffect(() => {
        const loadExistingProject = async () => {
            const urlProjectId = searchParams.get('projectId');

            if (urlProjectId && !projectId && !isLoadingProject) {
                setIsLoadingProject(true);
                try {
                    console.log('Loading existing project:', urlProjectId);
                    const project = await getProjectById(urlProjectId);

                    if (project) {
                        setProjectId(project._id);
                        const projectName = project.project_name || "Untitled";
                        setProjectName(projectName);
                        // Store project name in localStorage for internal canvas access
                        localStorage.setItem(`canvas-name-${project._id}`, projectName);
                        setIsProjectCreated(true);

                        // Load canvas data if it exists
                        if (project.canvasData && project.canvasData.nodes) {
                            // Ensure blank nodes have the correct blockType
                            const nodesWithBlockType = (project.canvasData.nodes || []).map((node: any) => {
                                if (node.type === 'blankNode' && !node.data.blockType) {
                                    return {
                                        ...node,
                                        data: {
                                            ...node.data,
                                            blockType: 'canvas' // Default to canvas type
                                        }
                                    };
                                }
                                return node;
                            });

                            setNodes(nodesWithBlockType);
                            setEdges(project.canvasData.edges || []);
                            console.log('Loaded canvas data:', project.canvasData);
                        }

                        console.log('Project loaded successfully:', project);
                    }
                } catch (error) {
                    console.error('Failed to load project:', error);
                } finally {
                    setIsLoadingProject(false);
                }
            }
        };

        loadExistingProject();
    }, [searchParams, projectId, isLoadingProject]);

    // Create project when user starts working (only for new projects, not when loading existing ones)
    useEffect(() => {
        const createNewProject = async () => {
            const urlProjectId = searchParams.get('projectId');

            // Only create a new project if:
            // 1. No project is created yet
            // 2. No project ID exists
            // 3. Not currently creating a project
            // 4. Not loading a project
            // 5. No project ID in URL (meaning it's a truly new blank canvas)
            // 6. User has started working (added nodes or edges)
            if (!isProjectCreated && !projectId && !isCreatingProjectRef.current && !isLoadingProject && !urlProjectId && (nodes.length > 0 || edges.length > 0)) {
                isCreatingProjectRef.current = true;
                try {
                    console.log('Creating new project...');
                    const newProject = await createProject({
                        project_name: projectName
                    });
                    setProjectId(newProject._id);
                    setIsProjectCreated(true);
                    console.log('Project created successfully:', newProject);
                } catch (error) {
                    console.error('Failed to create project:', error);
                } finally {
                    isCreatingProjectRef.current = false;
                }
            }
        };

        createNewProject();
    }, [nodes.length, edges.length, isProjectCreated, projectId, projectName, isLoadingProject, searchParams]);

    // Handle project name change
    const handleProjectNameChange = async (newName: string) => {
        setProjectName(newName);

        // Store project name in localStorage for internal canvas access
        if (projectId) {
            localStorage.setItem(`canvas-name-${projectId}`, newName);
        }

        if (projectId) {
            try {
                // Capture thumbnail when project name is changed
                let thumbnail = null;
                if (canvasElementRef?.current) {
                    try {
                        console.log('Capturing thumbnail for project name change...');
                        thumbnail = await captureCanvasScreenshot(canvasElementRef.current, {
                            width: 800,
                            height: 600,
                            quality: 0.9,
                            backgroundColor: '#F2F2F3'
                        });
                        console.log('Thumbnail captured for project name change');
                    } catch (thumbnailError) {
                        console.warn('Failed to capture thumbnail for project name change:', thumbnailError);
                    }
                }

                await updateProjectById(projectId, {
                    project_name: newName,
                    ...(thumbnail && { thumbnail })
                });
                console.log('Project name updated:', newName);
            } catch (error) {
                console.error('Failed to update project name:', error);
            }
        }
    };

    const handleModelChange = (value: string) => {
        setModel(value);
    };

    const toggleLibrary = () => {
        if (isAssistantOpen && !isLibraryOpen) {
            setIsAssistantOpen(false);
        }
        setIsLibraryOpen(!isLibraryOpen);
    };

    const toggleAssistant = () => {
        if (isLibraryOpen && !isAssistantOpen) {
            setIsLibraryOpen(false);
        }
        if (isAssistantOpen) {
            setCurrentPrompt(''); // Clear the prompt when closing
        }
        setIsAssistantOpen(!isAssistantOpen);
    };

    const handleDeleteFile = (nodeId: string, fileIndex: number) => {
        setNodes(
            (prevNodes: any) =>
                prevNodes
                    .map((node: any) => {
                        if (node.id === nodeId && node.data.images) {
                            const updatedImages = node.data.images.filter(
                                (_: any, index: number) => index !== fileIndex
                            );

                            // If no images left, delete the entire node
                            if (updatedImages.length === 0) {
                                return null;
                            }

                            // Update the node with remaining images
                            return {
                                ...node,
                                data: {
                                    ...node.data,
                                    images: updatedImages,
                                    title:
                                        updatedImages.length === 1
                                            ? `${updatedImages[0].type?.includes("pdf")
                                                ? "PDF"
                                                : updatedImages[0].type?.includes("document")
                                                    ? "Document"
                                                    : updatedImages[0].type?.includes("video")
                                                        ? "Video"
                                                        : "Image"
                                            }: ${updatedImages[0].name}`
                                            : `Mixed Files (${updatedImages.length})`,
                                },
                            };
                        }
                        return node;
                    })
                    .filter(Boolean) // Remove null values (deleted nodes)
        );
    };

    const handleDeleteNode = (nodeId: string) => {
        setNodes((prevNodes) => prevNodes.filter((node) => node.id !== nodeId));
        setEdges((prevEdges) =>
            prevEdges.filter(
                (edge) => edge.source !== nodeId && edge.target !== nodeId
            )
        );
    };

    const handleReplaceWithImageNode = (nodeId: string, imageData: any[], position: { x: number; y: number }) => {
        // Get the current node's position before removing it
        const currentNodes = nodes;
        const currentNode = currentNodes.find(node => node.id === nodeId);
        const nodePosition = currentNode?.position || position;

        // Remove the current blank node
        setNodes((prevNodes) => prevNodes.filter((node) => node.id !== nodeId));

        // Create the new image node
        if (imageData.length === 1) {
            // Single image node
            const fileType = imageData[0].type;
            const nodeTitle = fileType.includes("pdf")
                ? "PDF"
                : fileType.includes("document") || fileType.includes("word")
                    ? "Document"
                    : fileType.includes("video")
                        ? "Video"
                        : "Image";

            const newNodeId = `file-${Date.now()}`;
            const newNode: Node<any> = {
                id: newNodeId,
                type: "imageNode",
                data: {
                    images: imageData,
                    title: `${nodeTitle}: ${imageData[0].name}`,
                    onDelete: handleDeleteNode,
                    onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
                    onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
                    onTitleChange: (title: string) => {
                        setNodes(prev => prev.map(node =>
                            node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                        ));
                    },
                    isBatch: false,
                    isUploading: true,
                    uploadProgress: 0,
                    state: 'uploading',
                },
                position: nodePosition,
                draggable: true,
            };

            setNodes((prevNodes) => [...prevNodes, newNode]);

            // Simulate upload progress
            simulateUploadProgress(newNodeId, false);
        } else {
            // Batch upload node
            const newNodeId = `batch-${Date.now()}`;
            const newNode: Node<any> = {
                id: newNodeId,
                type: "imageNode",
                data: {
                    images: imageData,
                    title: `Batch Upload (${imageData.length} files)`,
                    onDelete: handleDeleteNode,
                    onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
                    onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
                    onTitleChange: (title: string) => {
                        setNodes(prev => prev.map(node =>
                            node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                        ));
                    },
                    isBatch: true,
                    isUploading: true,
                    uploadProgress: 0,
                    state: 'uploading',
                },
                position: nodePosition,
                draggable: true,
            };

            setNodes((prevNodes) => [...prevNodes, newNode]);

            // Simulate upload progress
            simulateUploadProgress(newNodeId, true);
        }
    };

    // Helper function to calculate next available position
    const getNextAvailablePosition = (nodeWidth = 250, gap = 50) => {
        if (nodes.length === 0) {
            return { x: 300, y: 300 };
        }

        // Find the rightmost node
        const rightmostNode = nodes.reduce((rightmost, node) => {
            return node.position.x > rightmost.position.x ? node : rightmost;
        }, nodes[0]);

        // Place new node to the right of the rightmost node
        return {
            x: rightmostNode.position.x + nodeWidth + gap,
            y: rightmostNode.position.y
        };
    };

    // Helper function to get the center of the visible viewport in flow coordinates
    const getViewportCenter = () => {
        try {
            const pane = document.querySelector('.react-flow__pane') as HTMLElement | null;
            const viewportEl = document.querySelector('.react-flow__viewport') as HTMLElement | null;

            if (pane && viewportEl) {
                const paneRect = pane.getBoundingClientRect();
                const m = getComputedStyle(viewportEl).transform;
                let zoom = 1, tx = 0, ty = 0;
                
                if (m && m !== 'none') {
                    const parts = m.match(/matrix\(([^)]+)\)/);
                    if (parts && parts[1]) {
                        const nums = parts[1].split(',').map(v => parseFloat(v.trim()));
                        if (nums.length >= 6) {
                            zoom = nums[0] || 1;
                            tx = nums[4] || 0;
                            ty = nums[5] || 0;
                        }
                    }
                }
                
                // Calculate center of visible viewport relative to pane
                // The center is at half the pane's width and height
                const centerX = paneRect.width / 2;
                const centerY = paneRect.height / 2;
                
                // Convert screen coordinates to flow coordinates
                // Account for pane offset and viewport transform
                const canvasX = centerX;
                const canvasY = centerY;
                const flowX = (canvasX - tx) / (zoom || 1);
                const flowY = (canvasY - ty) / (zoom || 1);
                
                console.log('Viewport center calculation:', {
                    paneWidth: paneRect.width,
                    paneHeight: paneRect.height,
                    zoom,
                    tx,
                    ty,
                    centerX,
                    centerY,
                    flowX,
                    flowY
                });
                
                return { x: flowX, y: flowY };
            }
        } catch (e) {
            console.error('Error calculating viewport center:', e);
        }
        
        // Fallback to default center
        console.log('Using fallback center position');
        return { x: 400, y: 300 };
    };

    // Handle tool selection from ToolsModal
    const handleToolSelect = (toolId: string) => {
        console.log('Tool selected:', toolId);
        
        if (toolId === 'table') {
            // Activate table tool - table will be created on canvas click
            setIsTableToolActive(true);
            // Deactivate other tools
            setIsTextToolActive(false);
            setIsShapeToolActive(false);
            setIsDocToolActive(false);
        } else if (toolId === 'doc') {
            console.log('Creating doc node...');
            // Create doc node centered on screen
            const docId = nanoid();
            // Get the actual viewport center
            // Since nodeOrigin is [0.5, 0.5], the position is the center of the node
            const viewportCenter = getViewportCenter();
            // Adjust vertical position to move document down slightly
            const position = {
                x: viewportCenter.x,
                y: viewportCenter.y + 150 // Move down by 150px
            };
            
            console.log('Doc position:', position);
            console.log('Doc ID:', docId);
            
            const docNode: Node<any> = {
                id: docId,
                type: 'doc',
                position: position,
                draggable: true,
                data: {
                    id: docId,
                    title: 'Untitled',
                    content: '<p>Start typing here…</p>',
                    docId: docId,
                    width: 800,
                    height: 900,
                    isHidden: false,
                    onSave: async (docId: string, content: string) => {
                        // Auto-save to backend
                        try {
                            // TODO: Replace with actual API call
                            // Example: await fetch('/api/doc/save', { method: 'POST', body: JSON.stringify({ docId, content }) });
                            console.log('Saving doc:', docId, content);
                        } catch (error) {
                            console.error('Error saving doc:', error);
                        }
                    },
                    onCopy: handleCopyDocNode,
                    onCut: handleCutDocNode,
                    onDelete: handleDeleteNode,
                    onAddComment: handleDocAddComment,
                    onWrapInSection: handleDocWrapInSection,
                    onSaveTemplate: handleDocSaveTemplate,
                    onReset: handleDocReset,
                    onTitleChange: (nodeId: string, title: string) => {
                        setNodes(prev => prev.map(node =>
                            node.id === nodeId ? { ...node, data: { ...node.data, title } } : node
                        ));
                    },
                    onContentChange: (nodeId: string, content: string) => {
                        setNodes(prev => prev.map(node =>
                            node.id === nodeId ? { ...node, data: { ...node.data, content } } : node
                        ));
                    },
                    onToggleHide: (nodeId: string, isHidden: boolean) => {
                        setNodes(prev => prev.map(node =>
                            node.id === nodeId ? { ...node, data: { ...node.data, isHidden } } : node
                        ));
                    },
                    onEditingChange: handleDocEditingChange,
                },
            };

            console.log('Doc node object:', docNode);
            setNodes((prevNodes) => {
                const newNodes = [...prevNodes, docNode];
                console.log('Updated nodes count:', newNodes.length);
                console.log('Doc node in nodes:', newNodes.find(n => n.type === 'doc'));
                return newNodes;
            });
            console.log('Doc node created immediately');
            
            // Deactivate other tools
            setIsTextToolActive(false);
            setIsShapeToolActive(false);
            setIsTableToolActive(false);
            setIsDocToolActive(false);
        } else {
            // Handle other tools here in the future
            console.log('Tool not yet implemented:', toolId);
        }
    };

    const handleAddNode = (blockData: {
        id: string;
        name: string;
        description: string;
    }) => {
        const newNode: Node<any> = {
            id: `node-${Date.now()}`, // Ensure unique ID
            type: "cardNode", // Must match the key in nodeTypes
            data: {
                title: blockData.name,
                description: blockData.description,
                onDelete: handleDeleteNode,
                blockData: blockData,
            },
            position: getNextAvailablePosition(),
            // draggable: true,
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);
    };

    const handleAddMagicalBlock = (blockType: string, title: string) => {
        const newNodeId = `blank-node-${Date.now()}`;
        const newNode: Node<any> = {
            id: newNodeId,
            type: "blankNode",
            data: {
                id: newNodeId,
                title: title,
                blockType: blockType as 'canvas' | 'ask' | 'agentic',
                onDelete: handleDeleteNode,
                onReplaceWithImageNode: handleReplaceWithImageNode,
                onCopyNode: handleCopyNode,
                onCutNode: handleCutNode,
                onPasteNode: handlePasteNode,
                clipboardContent: clipboardContent,
                onTitleChange: (title: string) => {
                    setNodes(prev => prev.map(node =>
                        node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                    ));
                },
                isExpanded: true,
                state: 'default',
            },
            position: getNextAvailablePosition(),
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);
        setIsLibraryOpen(false);
    };

    const handleCopyNode = (nodeData: any, position: { x: number; y: number }) => {
        const newNode: Node<any> = {
            id: nodeData.id,
            type: "blankNode",
            data: {
                ...nodeData,
                onDelete: handleDeleteNode,
                onReplaceWithImageNode: handleReplaceWithImageNode,
                onCopyNode: handleCopyNode,
                onCutNode: handleCutNode,
                onPasteNode: handlePasteNode,
                clipboardContent: clipboardContent,
                onTitleChange: (title: string) => {
                    setNodes(prev => prev.map(node =>
                        node.id === nodeData.id ? { ...node, data: { ...node.data, title } } : node
                    ));
                },
            },
            position: {
                x: position.x + 50, // Offset the new node slightly
                y: position.y + 50
            },
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);
    };

    // Handle copying document nodes
    const handleCopyDocNode = (nodeId: string, position: { x: number; y: number }) => {
        const originalNode = nodes.find(node => node.id === nodeId);
        if (!originalNode || originalNode.type !== 'doc') {
            console.warn('Doc node not found or invalid type:', nodeId);
            return;
        }

        // Store the doc node in clipboard for paste (as nodes array format)
        const clipboardData = {
            nodes: [{
                type: 'doc',
                id: originalNode.id,
                position: originalNode.position,
                data: {
                    title: originalNode.data?.title || 'Untitled',
                    content: originalNode.data?.content || '<p>Start typing here…</p>',
                    width: originalNode.data?.width || 800,
                    height: originalNode.data?.height || 900,
                    isHidden: originalNode.data?.isHidden || false,
                }
            }],
            isCut: false, // This is a copy, not a cut
        };

        setClipboardContent(clipboardData);
        handleAutoSaveNotification('Document copied to clipboard', 'success');
        console.log('Doc node copied to clipboard:', clipboardData);
    };

    // Handle cutting document nodes
    const handleCutDocNode = (nodeId: string) => {
        const originalNode = nodes.find(node => node.id === nodeId);
        if (!originalNode || originalNode.type !== 'doc') {
            console.warn('Doc node not found or invalid type:', nodeId);
            return;
        }

        // Store the doc node in clipboard for paste (as nodes array format)
        const clipboardData = {
            nodes: [{
                type: 'doc',
                id: originalNode.id,
                position: originalNode.position,
                data: {
                    title: originalNode.data?.title || 'Untitled',
                    content: originalNode.data?.content || '<p>Start typing here…</p>',
                    width: originalNode.data?.width || 800,
                    height: originalNode.data?.height || 900,
                    isHidden: originalNode.data?.isHidden || false,
                }
            }],
            isCut: true, // This is a cut
        };

        setClipboardContent(clipboardData);
        handleAutoSaveNotification('Document cut to clipboard', 'success');
        
        // Mark the original node as cut (visual indicator)
        setNodes(prevNodes =>
            prevNodes.map(node =>
                node.id === nodeId
                    ? { ...node, data: { ...node.data, isCut: true } }
                    : node
            )
        );
    };

    // Handle adding comment to doc node
    const handleDocAddComment = () => {
        // Trigger canvas add comment action
        try {
            window.dispatchEvent(new CustomEvent('canvasAddComment'));
        } catch (e) {
            console.warn('Add comment action failed:', e);
        }
    };

    // Handle wrapping doc node in a section
    const handleDocWrapInSection = () => {
        // Trigger canvas wrap in section action
        try {
            window.dispatchEvent(new CustomEvent('canvasWrapInSection'));
        } catch (e) {
            console.warn('Wrap in section action failed:', e);
        }
    };

    // Handle saving doc node as template
    const handleDocSaveTemplate = () => {
        // TODO: Implement save as template functionality
        handleAutoSaveNotification('Save as template feature coming soon', 'info');
        console.log('Save as template clicked');
    };

    // Handle resetting doc node
    const handleDocReset = () => {
        // TODO: Implement reset functionality
        handleAutoSaveNotification('Reset feature coming soon', 'info');
        console.log('Reset node clicked');
    };

    const handleCutNode = (nodeData: any) => {
        // Store in clipboard
        setClipboardContent(nodeData);

        // Mark the original node as cut (visual indicator) - keep it visible
        setNodes(prevNodes =>
            prevNodes.map(node =>
                node.id === nodeData.id
                    ? { ...node, data: { ...node.data, isCut: true } }
                    : node
            )
        );
    };

    const handlePasteNode = (position: { x: number; y: number }) => {
        if (!clipboardContent) return;

        const newNode: Node<any> = {
            id: `pasted-${Date.now()}`,
            type: "blankNode",
            data: {
                ...clipboardContent,
                id: `pasted-${Date.now()}`,
                onDelete: handleDeleteNode,
                onReplaceWithImageNode: handleReplaceWithImageNode,
                onCopyNode: handleCopyNode,
                onCutNode: handleCutNode,
                onPasteNode: handlePasteNode,
                clipboardContent: clipboardContent,
                isCut: false, // Reset cut state
                onTitleChange: (title: string) => {
                    setNodes(prev => prev.map(node =>
                        node.id === `pasted-${Date.now()}` ? { ...node, data: { ...node.data, title } } : node
                    ));
                },
            },
            position: {
                x: position.x + 50,
                y: position.y + 50
            },
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);

        // Clear the cut state from the original node if it was cut
        if (clipboardContent.isCut) {
            setNodes(prevNodes =>
                prevNodes.map(node =>
                    node.id === clipboardContent.id
                        ? { ...node, data: { ...node.data, isCut: false } }
                        : node
                )
            );
            // Clear clipboard after paste
            setClipboardContent(null);
        }

    };

    const handleDuplicateShapeNode = (_nodeId: string, nodeData: any, position: { x: number; y: number }) => {
        const newNodeId = `shape-${Date.now()}`;
        const newNode: Node<any> = {
            id: newNodeId,
            type: 'shapeNode',
            data: {
                ...nodeData,
                id: newNodeId,
                onDelete: handleDeleteNode,
                onUpdate: handleShapeUpdate,
                onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateShapeNode(id, data, pos),
            },
            position: {
                x: position.x + 50,
                y: position.y + 50,
            },
            draggable: true,
        };
        setNodes(prev => [...prev, newNode]);
    };

    const handleDuplicateImageNode = (_nodeId: string, nodeData: any, position: { x: number; y: number }) => {
        const newNodeId = `image-${Date.now()}`;
        const newNode: Node<any> = {
            id: newNodeId,
            type: "imageNode",
            data: {
                ...nodeData,
                title: nodeData.title ? `${nodeData.title} (Copy)` : 'Untitled (Copy)',
                onDelete: handleDeleteNode,
                onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
                onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
                onTitleChange: (title: string) => {
                    setNodes(prev => prev.map(node =>
                        node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                    ));
                },
            },
            position: {
                x: position.x + 50, // Offset the new node slightly
                y: position.y + 50
            },
            draggable: true,
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);
    };

    // Handle Alt/Option + drag duplication for any node type
    const handleDuplicateNode = (nodeId: string, nodeData: any, position: { x: number; y: number }) => {
        const originalNode = nodes.find(node => node.id === nodeId);
        if (!originalNode) return;

        const newNodeId = `${nodeId}-copy-${Date.now()}`;
        let newNode: Node<any>;

        // Create a copy based on the node type
        switch (originalNode.type) {
            case 'stickyNote':
                newNode = {
                    id: newNodeId,
                    type: "stickyNote",
                    data: {
                        content: nodeData.content || "",
                        color: nodeData.color || "#FBBF24",
                        onDelete: handleDeleteNode,
                        onColorChange: handleStickyNoteColorChange,
                        onContentChange: handleStickyNoteContentChange,
                        onEditingChange: handleStickyNoteEditingChange,
                        onSelectionChange: handleStickyNoteSelectionChange,
                        onCopyNode: handleStickyNoteCopy,
                        onCutNode: handleStickyNoteCut,
                        onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
                        onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
                        onAddCommentAtNode: (targetId: string) => handleStickyNoteAddComment(targetId),
                    },
                    position: position,
                    draggable: true,
                };
                break;

            case 'blankNode':
                newNode = {
                    id: newNodeId,
                    type: "blankNode",
                    data: {
                        id: newNodeId,
                        title: nodeData.title ? `${nodeData.title} (Copy)` : 'Untitled (Copy)',
                        blockType: nodeData.blockType || 'canvas',
                        onDelete: handleDeleteNode,
                        onReplaceWithImageNode: handleReplaceWithImageNode,
                        onCopyNode: handleCopyNode,
                        onCutNode: handleCutNode,
                        onPasteNode: handlePasteNode,
                        clipboardContent: clipboardContent,
                        onTitleChange: (title: string) => {
                            setNodes(prev => prev.map(node =>
                                node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                            ));
                        },
                        isExpanded: true,
                        state: 'default',
                    },
                    position: position,
                };
                break;

            case 'imageNode':
                newNode = {
                    id: newNodeId,
                    type: "imageNode",
                    data: {
                        ...nodeData,
                        title: nodeData.title ? `${nodeData.title} (Copy)` : 'Untitled (Copy)',
                        onDelete: handleDeleteNode,
                        onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
                        onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
                        onTitleChange: (title: string) => {
                            setNodes(prev => prev.map(node =>
                                node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                            ));
                        },
                    },
                    position: position,
                    draggable: true,
                };
                break;

            case 'groupNode':
                newNode = {
                    id: newNodeId,
                    type: "groupNode",
                    data: {
                        id: newNodeId,
                        title: nodeData.title ? `${nodeData.title} (Copy)` : 'Group (Copy)',
                        children: nodeData.children || [],
                        onDelete: handleDeleteNode,
                        onUngroup: handleUngroupNodes,
                        onRename: handleRenameGroup,
                        isExpanded: true,
                    },
                    position: position,
                    draggable: true,
                };
                break;

            case 'shapeNode':
                newNode = {
                    id: newNodeId,
                    type: 'shapeNode',
                    data: {
                        ...originalNode.data,
                        id: newNodeId,
                        onDelete: handleDeleteNode,
                        onUpdate: handleShapeUpdate,
                        onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateShapeNode(id, data, pos),
                    },
                    position: position,
                    draggable: true,
                };
                break;
            default:
                // For other node types, create a basic copy
                newNode = {
                    id: newNodeId,
                    type: originalNode.type,
                    data: {
                        ...nodeData,
                        title: nodeData.title ? `${nodeData.title} (Copy)` : 'Copy',
                        onDelete: handleDeleteNode,
                    },
                    position: position,
                    draggable: true,
                };
                break;
        }

        setNodes((prevNodes) => [...prevNodes, newNode]);
    };

    const handleStickyNoteColorChange = (nodeId: string, color: any) => {
        setNodes((prevNodes) =>
            prevNodes.map((node) =>
                node.id === nodeId ? { ...node, data: { ...node.data, color } } : node
            )
        );
    };

    // Sticky note toolbar actions
    const handleStickyNotePasteAtNode = (nodeId: string) => {
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return;
        handleContextMenuPaste(node.position);
    };

    const handleStickyNoteDownload = (nodeId: string) => {
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return;
        // Find the DOM element for this sticky note by data-id
        const nodeElement = document.querySelector(`[data-id="${nodeId}"]`) as HTMLElement | null;
        if (!nodeElement) return;

        // Target the inner note container to avoid selection outlines
        const captureTarget = nodeElement.querySelector('[data-is-resizing]') as HTMLElement || nodeElement;

        html2canvas(captureTarget, {
            backgroundColor: '#FFFFFF',
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false,
            onclone: (doc) => {
                // Ensure cloned node has no selection outline
                const el = doc.querySelector(`[data-id="${nodeId}"]`) as HTMLElement | null;
                if (el) {
                    el.style.outline = 'none';
                    el.classList.remove('selected');
                }
            }
        }).then((canvas) => {
            canvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `sticky-note-${nodeId}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, 'image/png');
        }).catch((err) => {
            console.error('Failed to capture sticky note as PNG:', err);
        });
    };

    const handleStickyNoteAddComment = (nodeId: string) => {
        // Place comment at the center of the node via the comment system
        setNodes(currentNodes => {
            const node = currentNodes.find(n => n.id === nodeId);
            if (!node) return currentNodes;

            const nodeElement = document.querySelector(`[data-id="${nodeId}"]`) as HTMLElement;
            const canvasElement = document.querySelector('.react-flow') as HTMLElement;
            if (!nodeElement || !canvasElement) return currentNodes;

            const nodeRect = nodeElement.getBoundingClientRect();
            const canvasRect = canvasElement.getBoundingClientRect();
            const commentPosition = {
                x: nodeRect.left - canvasRect.left + (nodeRect.width / 2) - 16,
                y: nodeRect.top - canvasRect.top + (nodeRect.height / 2) - 16,
            };

            setCommentClickPosition(commentPosition);
            setTriggerCommentMode(true);
            return currentNodes;
        });
    };

    const handleStickyNoteContentChange = (nodeId: string, content: string) => {
        setNodes((prevNodes) =>
            prevNodes.map((node) =>
                node.id === nodeId ? { ...node, data: { ...node.data, content } } : node
            )
        );
    };

    const handleStickyNoteEditingChange = (nodeId: string, isEditing: boolean) => {
        setEditingStickyNotes(prev => {
            const newSet = new Set(prev);
            if (isEditing) {
                newSet.add(nodeId);
            } else {
                newSet.delete(nodeId);
            }
            return newSet;
        });

        // Update the node's draggable property
        // When not editing, disable dragging so resize handles work
        setNodes((prevNodes) =>
            prevNodes.map((node) =>
                node.id === nodeId ? { ...node, draggable: false } : node
            )
        );
    };

    const handleStickyNoteSelectionChange = (nodeId: string, isSelected: boolean) => {
        // Update the node's draggable property based on selection
        // When selected, disable dragging so resize handles work immediately
        setNodes((prevNodes) =>
            prevNodes.map((node) =>
                node.id === nodeId ? { ...node, draggable: !isSelected } : node
            )
        );
    };

    const handleDocEditingChange = (nodeId: string, isEditing: boolean) => {
        // Update the node's draggable property based on editing state
        // When editing, disable dragging so text selection works
        setNodes((prevNodes) =>
            prevNodes.map((node) =>
                node.id === nodeId ? { ...node, draggable: !isEditing } : node
            )
        );
    };

    const handleAddUploadNode = () => {
        if (inputRef) {
            console.log(inputRef.current)
        }
        inputRef.current?.click();
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            handleFileUpload(files);
        }

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const handleToggleCommentMode = () => {
        setIsCommentMode(prev => {
            const next = !prev;
            if (!next) {
                // Exiting comment mode
                setTriggerCommentMode(false);
                setCommentClickPosition(null);
            }
            return next;
        });
    };

    // Text tool handlers
    const handleTextToolClick = () => {
        // Position the text tool in the center-left area to avoid overlap with controls
        const centerX = Math.max(300, window.innerWidth / 3);
        const centerY = Math.max(200, window.innerHeight / 3);
        setTextToolPosition({ x: centerX, y: centerY });
        setIsTextToolActive(true);
    };

    const handleTextToolMouseLeave = () => {
        // When mouse leaves the text tool, it will start writing
        // This is handled in the TextTool component itself
    };

    const handleTextSubmit = (text: string, formatting: any) => {
        // Store the original click position to ensure consistent positioning
        const originalClickPosition = { ...textToolPosition };
        console.log(originalClickPosition);

        // Convert current text tool screen position to React Flow coordinates
        const pane = document.querySelector('.react-flow__pane') as HTMLElement | null;
        const viewportEl = document.querySelector('.react-flow__viewport') as HTMLElement | null;

        let flowX = originalClickPosition.x;
        let flowY = originalClickPosition.y;

        try {
            if (pane && viewportEl) {
                const paneRect = pane.getBoundingClientRect();
                const m = getComputedStyle(viewportEl).transform; // matrix(a, b, c, d, tx, ty)
                let zoom = 1, tx = 0, ty = 0;
                if (m && m !== 'none') {
                    const parts = m.match(/matrix\(([^)]+)\)/);
                    if (parts && parts[1]) {
                        const nums = parts[1].split(',').map(v => parseFloat(v.trim()));
                        if (nums.length >= 6) {
                            zoom = nums[0] || 1; // a
                            tx = nums[4] || 0;   // translateX
                            ty = nums[5] || 0;   // translateY
                        }
                    }
                }
                const canvasX = originalClickPosition.x - paneRect.left;
                const canvasY = originalClickPosition.y - paneRect.top;
                flowX = (canvasX - tx) / (zoom || 1);
                flowY = (canvasY - ty) / (zoom || 1);
            }
        } catch { }

        // Create a text node with the submitted text and formatting
        const newNodeId = `text-${Date.now()}`;
        const newNode: Node<any> = {
            id: newNodeId,
            type: "textNode",
            data: {
                id: newNodeId,
                content: text || "Write a text", // Default placeholder text if empty
                formatting: formatting,
                onDelete: handleDeleteNode,
                onContentChange: (id: string, content: string) => {
                    setNodes(prev => prev.map(node =>
                        node.id === id ? { ...node, data: { ...node.data, content } } : node
                    ));
                },
                onFormattingChange: (id: string, formatting: any) => {
                    setNodes(prev => prev.map(node =>
                        node.id === id ? { ...node, data: { ...node.data, formatting } } : node
                    ));
                },
            },

            position: { x: flowX, y: flowY + 20 },
            draggable: true,
        };

        setNodes((prevNodes) => [...prevNodes, newNode]);
        setIsTextToolActive(false);
    };

    const handleTextToolCancel = () => {
        setIsTextToolActive(false);
    };

    const handleShapeUpdate = (nodeId: string, data: any) => {
        setNodes((prevNodes) =>
            prevNodes.map((node) =>
                node.id === nodeId
                    ? { ...node, data: { ...node.data, ...data } }
                    : node
            )
        );
    };

    const handleShapeToolClick = (shapeType: 'rectangle' | 'ellipse' | 'triangle' | 'star' | 'arrow' | 'line') => {
        setSelectedShapeType(shapeType);
        setIsShapeToolActive(true);
        setIsTextToolActive(false);
        setIsCommentMode(false);
    };

    /**
     * Check if a position overlaps with existing nodes
     * Returns true if the position would overlap with any existing node
     * Accounts for node dimensions and adds padding for better spacing
     */
    const checkNodeOverlap = (
        position: { x: number; y: number },
        nodes: Node<any>[],
        nodeWidth: number = 180,
        nodeHeight: number = 60,
        padding: number = 40
    ): boolean => {
        // Calculate minimum distance needed (node diagonal + padding for safe spacing)
        const nodeDiagonal = Math.sqrt(nodeWidth * nodeWidth + nodeHeight * nodeHeight);
        const minDistance = (nodeDiagonal / 2) + padding;
        
        return nodes.some((node) => {
            if (node.type !== 'mindMapNode') return false;
            
            const distance = Math.sqrt(
                Math.pow(node.position.x - position.x, 2) + 
                Math.pow(node.position.y - position.y, 2)
            );
            
            return distance < minDistance;
        });
    };

    /**
     * Find a non-overlapping position for a new node
     * Tries multiple positions in a spiral pattern if the initial position overlaps
     */
    const findNonOverlappingPosition = (
        initialPosition: { x: number; y: number },
        nodes: Node<any>[],
        direction: 'top' | 'right' | 'bottom' | 'left'
    ): { x: number; y: number } => {
        let position = { ...initialPosition };
        let attempts = 0;
        const maxAttempts = 15;
        const spiralStep = 40; // Step size for moving away from overlapping nodes

        while (checkNodeOverlap(position, nodes) && attempts < maxAttempts) {
            attempts++;
            
            // Move further away in the same direction
            switch (direction) {
                case 'top':
                    position.y -= spiralStep;
                    break;
                case 'right':
                    position.x += spiralStep;
                    break;
                case 'bottom':
                    position.y += spiralStep;
                    break;
                case 'left':
                    position.x -= spiralStep;
                    break;
            }
        }

        return position;
    };

    // Ref to prevent double node creation - tracks in-flight creation requests by parent+direction
    const creatingNodeRef = useRef<Set<string>>(new Set());
    // Ref to store latest nodes and edges for use in callbacks
    const nodesRef = useRef<Node<any>[]>(nodes);
    const edgesRef = useRef<Edge[]>(edges);

    // Keep refs in sync with state
    useEffect(() => {
        nodesRef.current = nodes;
    }, [nodes]);

    useEffect(() => {
        edgesRef.current = edges;
    }, [edges]);

    /**
     * Handle creating a child mind map node from a parent node
     * Called when user clicks a connector button on a mind map node
     */
    const handleCreateMindMapNode = useCallback((
        parentId: string,
        direction: 'top' | 'right' | 'bottom' | 'left'
    ) => {
        // Create a unique key for this creation request (parent + direction)
        const creationKey = `${parentId}-${direction}`;
        
        // Prevent double creation - if already creating, ignore
        if (creatingNodeRef.current.has(creationKey)) {
            return;
        }
        
        // Mark as creating immediately
        creatingNodeRef.current.add(creationKey);

        // Get current state from refs (latest values)
        const currentNodes = nodesRef.current;
        const currentEdges = edgesRef.current;

        // Find parent node
        const parentNode = currentNodes.find((node) => node.id === parentId);
        if (!parentNode) {
            creatingNodeRef.current.delete(creationKey);
            return;
        }

        // Spacing constants for professional, consistent layout
        const DEFAULT_CHILD_W = 200;
        const DEFAULT_CHILD_H = 60;
        const parentW = Math.max(120, Number((parentNode as any)?.data?.width) || 220);
        const parentH = Math.max(40, Number((parentNode as any)?.data?.height) || 70);
        const CONNECTOR_GAP = 60; // extra gap between node edges for connector circles and readability
        const BASE_OFFSET_X = parentW / 2 + DEFAULT_CHILD_W / 2 + CONNECTOR_GAP; // constant X offset for left/right
        const BASE_OFFSET_Y = parentH / 2 + DEFAULT_CHILD_H / 2 + CONNECTOR_GAP; // constant Y offset for top/bottom
        const SIBLING_GAP = 110; // equal spacing between siblings on the perpendicular axis

        // Determine sibling count for this direction (existing children from this side)
        const siblingsCountForDir = currentEdges.filter(e => e.source === parentId && e.sourceHandle === direction).length;

        // Stagger offsets: 0, -GAP, +GAP, -2*GAP, +2*GAP, ...
        const perpendicularOffset = (n: number) => {
            if (n <= 0) return 0;
            const k = Math.ceil(n / 2) * SIBLING_GAP;
            const sign = n % 2 === 1 ? -1 : 1;
            return sign * k;
        };

        // Initial aligned position (center-to-center); constant primary axis, staggered perpendicular axis
        let alignedPosition = { x: parentNode.position.x, y: parentNode.position.y };
        switch (direction) {
            case 'right':
                alignedPosition = { x: parentNode.position.x + BASE_OFFSET_X, y: parentNode.position.y + perpendicularOffset(siblingsCountForDir) };
                break;
            case 'left':
                alignedPosition = { x: parentNode.position.x - BASE_OFFSET_X, y: parentNode.position.y + perpendicularOffset(siblingsCountForDir) };
                break;
            case 'top':
                alignedPosition = { x: parentNode.position.x + perpendicularOffset(siblingsCountForDir), y: parentNode.position.y - BASE_OFFSET_Y };
                break;
            case 'bottom':
                alignedPosition = { x: parentNode.position.x + perpendicularOffset(siblingsCountForDir), y: parentNode.position.y + BASE_OFFSET_Y };
                break;
        }

        // Nudge if overlapping by moving further out along the creation direction (keeps alignment)
        const newPosition = findNonOverlappingPosition(alignedPosition, currentNodes, direction);

        const childNodeId = `mindmap-node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Create new edge connecting parent to child - using bezier type
        const newEdge: Edge = {
            id: `mindmap-edge-${parentId}-${childNodeId}`,
            source: parentId,
            target: childNodeId,
            sourceHandle: direction,
            type: 'mindMapEdge', // Use custom mindMapEdge type with bezier curves
            animated: false,
            style: {},
        };

        // Calculate updated edges
        const updatedEdges = [...currentEdges, newEdge];

        // First add the new child node
        setNodes((prevNodes) => {
            // Critical: Double-check node doesn't already exist
            if (prevNodes.some(n => n.id === childNodeId)) {
                creatingNodeRef.current.delete(creationKey);
                return prevNodes;
            }

            // Update all existing mind map nodes with new edges array
            const updatedNodes = prevNodes.map((node) => {
                if (node.type === 'mindMapNode') {
                    return {
                        ...node,
                        data: {
                            ...node.data,
                            edges: updatedEdges,
                            onCreateNode: handleCreateMindMapNode,
                        },
                    };
                }
                return node;
            });

            // Create new child node
            const newChildNode: Node<any> = {
                id: childNodeId,
                type: 'mindMapNode',
                position: newPosition,
                data: {
                    label: 'New Node',
                    parentId: parentId,
                    parentDir: direction,
                    width: DEFAULT_CHILD_W,
                    height: DEFAULT_CHILD_H,
                    edges: updatedEdges,
                    onCreateNode: handleCreateMindMapNode,
                    onLabelChange: (nid: string, text: string) => {
                        setNodes(prev => prev.map(n => n.id === nid ? { ...n, data: { ...n.data, label: text } } : n));
                    },
                    onAutoSize: (nid: string, w: number, h: number) => {
                        setNodes(prev => prev.map(n => n.id === nid ? { ...n, data: { ...n.data, width: Math.max(120, w), height: Math.max(40, h) } } : n));
                    },
                },
                draggable: true,
            };

            const withChild = [...updatedNodes, newChildNode];
            nodesRef.current = withChild;
            return withChild;
        });

        // Then add the edge so it renders immediately against existing nodes
        setEdges((prevEdges) => {
            const next = [...prevEdges, newEdge];
            edgesRef.current = next;
            return next;
        });

        // Clear the creation flag shortly after
        setTimeout(() => {
            creatingNodeRef.current.delete(creationKey);
        }, 300);
    }, [setNodes, setEdges, findNonOverlappingPosition]);

    /**
     * Handle mind map tool click - creates a root mind map node
     * Calculates position in center of viewport or next available position
     */
    const handleMindMapToolClick = useCallback(() => {
        setNodes((prevNodes) => {
            setEdges((prevEdges) => {
                // Calculate center position of viewport or use next available position
                const viewportCenter = { x: 400, y: 300 }; // Default center
                let newNodePosition = viewportCenter;
                
                if (prevNodes.length > 0) {
                    // Find the rightmost node
                    const rightmostNode = prevNodes.reduce((rightmost, node) => {
                        return node.position.x > rightmost.position.x ? node : rightmost;
                    }, prevNodes[0]);
                    // Place new node to the right of the rightmost node
                    newNodePosition = {
                        x: rightmostNode.position.x + 180 + 50,
                        y: rightmostNode.position.y
                    };
                }

                const rootNodeId = `mindmap-root-${Date.now()}`;

                // Create root mind map node
                const rootNode: Node<any> = {
                    id: rootNodeId,
                    type: 'mindMapNode',
                    position: newNodePosition,
                    data: {
                        label: 'Central Idea',
                        width: 150,
                        height: 70,
                        edges: prevEdges,
                        onCreateNode: handleCreateMindMapNode,
                        onLabelChange: (nid: string, text: string) => {
                            setNodes(prev => prev.map(n => n.id === nid ? { ...n, data: { ...n.data, label: text } } : n));
                        },
                        onAutoSize: (nid: string, w: number, h: number) => {
                            setNodes(prev => prev.map(n => n.id === nid ? { ...n, data: { ...n.data, width: Math.max(120, w), height: Math.max(40, h) } } : n));
                        },
                    },
                    draggable: true,
                };

                // Update all existing mind map nodes with new edges array and callback, then add root
                setNodes((currentNodes) => {
                    const updatedNodes = currentNodes.map((node) => {
                        if (node.type === 'mindMapNode') {
                            return {
                                ...node,
                                data: {
                                    ...node.data,
                                    edges: prevEdges,
                                    onCreateNode: handleCreateMindMapNode,
                                },
                            };
                        }
                        return node;
                    });
                    return [...updatedNodes, rootNode];
                });

                return prevEdges;
            });
            return prevNodes;
        });
    }, [setNodes, setEdges, handleCreateMindMapNode]);

    // Update all mind map nodes when edges change to keep them in sync
    // Skip updates during node creation to prevent duplicates
    useEffect(() => {
        // Skip if node creation is in progress
        if (creatingNodeRef.current.size > 0) {
            return;
        }

        const hasMindMapNodes = nodes.some((node) => node.type === 'mindMapNode');
        if (!hasMindMapNodes) return;

        setNodes((prevNodes) => {
            // Check if any node needs edge update by comparing edge arrays
            const needsUpdate = prevNodes.some((node) => {
                if (node.type === 'mindMapNode') {
                    const nodeEdges = (node.data?.edges || []) as Edge[];
                    // Compare by length first (fast check)
                    if (nodeEdges.length !== edges.length) return true;
                    // Compare edge IDs
                    const nodeEdgeIds = new Set(nodeEdges.map((e: Edge) => e.id));
                    const currentEdgeIds = new Set(edges.map(e => e.id));
                    if (nodeEdgeIds.size !== currentEdgeIds.size) return true;
                    // Check if all IDs match
                    for (const id of nodeEdgeIds) {
                        if (!currentEdgeIds.has(id)) return true;
                    }
                    return false;
                }
                return false;
            });

            if (!needsUpdate) return prevNodes;

            return prevNodes.map((node) => {
                if (node.type === 'mindMapNode') {
                    return {
                        ...node,
                        data: {
                            ...node.data,
                            edges: edges,
                            onCreateNode: handleCreateMindMapNode,
                            onLabelChange: (nid: string, text: string) => {
                                setNodes(p => p.map(n => n.id === nid ? { ...n, data: { ...n.data, label: text } } : n));
                            },
                            onAutoSize: (nid: string, w: number, h: number) => {
                                setNodes(p => p.map(n => n.id === nid ? { ...n, data: { ...n.data, width: Math.max(120, w), height: Math.max(40, h) } } : n));
                            },
                        },
                    };
                }
                return node;
            });
        });
    }, [edges, setNodes, handleCreateMindMapNode, nodes]);

    // Handle mouse movement for cursor preview
    const handleMouseMove = useCallback((event: MouseEvent) => {
        if (isShapeToolActive) {
            setCursorPosition({ x: event.clientX, y: event.clientY });
        }
    }, [isShapeToolActive]);

    // Mouse event handlers for drag-to-draw
    const handleShapeMouseDown = useCallback((event: React.MouseEvent) => {
        if (!isShapeToolActive) return;

        console.log('=== MOUSE DOWN ===');
        console.log('isShapeToolActive:', isShapeToolActive);
        console.log('isDrawing:', isDrawing);

        // Use React Flow coordinate system
        const reactFlowBounds = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - reactFlowBounds.left;
        const y = event.clientY - reactFlowBounds.top;

        setDrawStartPosition({ x, y });
        setDrawCurrentPosition({ x, y });

        console.log('Start position set:', { x, y });
    }, [isShapeToolActive, isDrawing]);

    const handleShapeMouseMove = useCallback((event: React.MouseEvent) => {
        if (!isShapeToolActive) return;

        // Use React Flow coordinate system
        const reactFlowBounds = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - reactFlowBounds.left;
        const y = event.clientY - reactFlowBounds.top;

        setCursorPosition({ x, y });

        // Start drawing if we've moved enough from the start position
        if (!isDrawing && drawStartPosition.x !== 0 && drawStartPosition.y !== 0) {
            const distance = Math.sqrt(
                Math.pow(x - drawStartPosition.x, 2) + Math.pow(y - drawStartPosition.y, 2)
            );
            if (distance > 10) { // Increased threshold to 10px for better single click detection
                console.log('=== STARTING DRAW MODE ===');
                console.log('Distance moved:', distance);
                setIsDrawing(true);
                event.preventDefault();
                event.stopPropagation();
            }
        }

        if (isDrawing) {
            setDrawCurrentPosition({ x, y });
        }
    }, [isShapeToolActive, isDrawing, drawStartPosition]);

    const handleShapeMouseUp = useCallback((event: React.MouseEvent) => {
        if (!isShapeToolActive) return;

        console.log('=== MOUSE UP ===');
        console.log('isDrawing:', isDrawing);

        // Use React Flow coordinate system
        const reactFlowBounds = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - reactFlowBounds.left;
        const y = event.clientY - reactFlowBounds.top;

        // If we were drawing, create the drag shape
        if (isDrawing) {
            const width = Math.abs(x - drawStartPosition.x);
            const height = Math.abs(y - drawStartPosition.y);

            // Only create shape if it's large enough (drag operation)
            if (width > 10 && height > 10) {
                // Calculate the top-left corner position for drag
                const shapeX = Math.min(drawStartPosition.x, x);
                const shapeY = Math.min(drawStartPosition.y, y);

                console.log('=== DRAG SHAPE CREATION ===');
                console.log('Start position:', drawStartPosition);
                console.log('End position:', { x, y });
                console.log('Calculated position:', { shapeX, shapeY });
                console.log('Size:', { width, height });

                const newId = `shape-${Date.now()}`;
                const newShape: Node<any> = {
                    id: newId,
                    type: "shapeNode",
                    data: {
                        id: newId,
                        shapeType: selectedShapeType,
                        width: width,
                        height: height,
                        fillColor: 'transparent',
                        strokeColor: selectedShapeType === 'arrow' ? '#2B776E' : '#000',
                        strokeWidth: 2,
                        strokeStyle: selectedShapeType === 'arrow' ? 'dashed' : 'solid',
                        text: '',
                        textColor: '#000',
                        fontSize: 14,
                        fontFamily: 'Arial, sans-serif',
                        isFilled: true,
                        textFormatting: {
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
                        onDelete: handleDeleteNode,
                        onUpdate: handleShapeUpdate,
                        onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateShapeNode(id, data, pos),
                    },
                    // React Flow nodeOrigin is [0.5, 0.5] => position is the center
                    position: { x: shapeX + width / 2, y: shapeY + height / 2 },
                    draggable: true,
                };

                setNodes((prevNodes) => [...prevNodes, newShape]);
                console.log('=== SHAPE CREATED (DRAG) ===');
                console.log('Shape:', newShape);
            }
        } else {
            // Single click - create default size shape centered on click position
            console.log('=== SINGLE CLICK - CREATING DEFAULT SHAPE ===');
            console.log('Click position:', { x, y });
            console.log('Centered position will be:', { x: x - 125, y: y - 125 });

            const newId = `shape-${Date.now()}`;
            const newShape: Node<any> = {
                id: newId,
                type: "shapeNode",
                data: {
                    id: newId,
                    shapeType: selectedShapeType,
                    width: 250,
                    height: 250,
                    fillColor: 'transparent',
                    strokeColor: '#000',
                    strokeWidth: 2,
                    strokeStyle: 'solid',
                    text: '',
                    textColor: '#000',
                    fontSize: 14,
                    fontFamily: 'Arial, sans-serif',
                    isFilled: true,
                    textFormatting: {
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
                    onDelete: handleDeleteNode,
                    onUpdate: handleShapeUpdate,
                    onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateShapeNode(id, data, pos),
                },
                // nodeOrigin is center; set position to the click point directly
                position: { x, y },
                draggable: true,
            };

            setNodes((prevNodes) => [...prevNodes, newShape]);
            console.log('=== DEFAULT SHAPE CREATED ===');
            console.log('Shape:', newShape);
        }

        // Reset drawing state
        setIsDrawing(false);
        setDrawStartPosition({ x: 0, y: 0 });
        setDrawCurrentPosition({ x: 0, y: 0 });
        setIsShapeToolActive(false);
    }, [isShapeToolActive, isDrawing, drawStartPosition, selectedShapeType, handleDeleteNode, handleShapeUpdate]);

    // Add event listeners for mouse events
    useEffect(() => {
        if (isShapeToolActive) {
            document.addEventListener('mousemove', handleMouseMove);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
            };
        }
    }, [isShapeToolActive, handleMouseMove]);

    const handleCanvasClick = (event: React.MouseEvent) => {
        if (isCommentMode) {
            // Calculate the position relative to the canvas container
            const canvasElement = event.currentTarget as HTMLElement;
            const rect = canvasElement.getBoundingClientRect();

            // Get screen coordinates relative to canvas
            const screenX = event.clientX - rect.left;
            const screenY = event.clientY - rect.top;

            const clickPosition = {
                x: screenX - 16,
                y: screenY - 16,
            };

            setCommentClickPosition(clickPosition);
            setTriggerCommentMode(true);
            return;
        } else if (isTextToolActive) {
            // Position text tool at click location, but ensure it's visible
            const x = Math.max(200, Math.min(event.clientX, window.innerWidth - 500));
            const y = Math.max(150, Math.min(event.clientY, window.innerHeight - 200));
            setTextToolPosition({ x, y });
        } else if (isTableToolActive) {
            console.log('Table tool active - creating table at click position');
            // Create table at click position
            const reactFlowBounds = (
                event.currentTarget as HTMLElement
            ).getBoundingClientRect();
            const x = event.clientX - reactFlowBounds.left;
            const y = event.clientY - reactFlowBounds.top;

            // Use ReactFlow's built-in coordinate conversion via the viewport
            const pane = document.querySelector('.react-flow__pane') as HTMLElement | null;
            const viewportEl = document.querySelector('.react-flow__viewport') as HTMLElement | null;

            let flowX = x;
            let flowY = y;

            try {
                if (pane && viewportEl) {
                    const paneRect = pane.getBoundingClientRect();
                    const m = getComputedStyle(viewportEl).transform;
                    let zoom = 1, tx = 0, ty = 0;
                    if (m && m !== 'none') {
                        const parts = m.match(/matrix\(([^)]+)\)/);
                        if (parts && parts[1]) {
                            const nums = parts[1].split(',').map(v => parseFloat(v.trim()));
                            if (nums.length >= 6) {
                                zoom = nums[0] || 1;
                                tx = nums[4] || 0;
                                ty = nums[5] || 0;
                            }
                        }
                    }
                    // Account for pane offset and viewport transform
                    const canvasX = x - paneRect.left;
                    const canvasY = y - paneRect.top;
                    flowX = (canvasX - tx) / (zoom || 1);
                    flowY = (canvasY - ty) / (zoom || 1);
                }
            } catch (e) {
                console.error('Error converting coordinates:', e);
                // Fallback: use simple coordinates if conversion fails
                flowX = x;
                flowY = y;
            }

            console.log('Creating table at position:', { x: flowX - 300, y: flowY - 200 });

            const tableNode: Node<any> = {
                id: `table-node-${Date.now()}`,
                type: 'tableNode',
                position: { x: flowX - 300, y: flowY - 200 }, // Center the table (600/2 width, 400/2 height)
                data: {
                    columns: [],
                    rows: [],
                    width: 600,
                    height: 400,
                },
            };

            setNodes((prevNodes) => [...prevNodes, tableNode]);
            setIsTableToolActive(false); // Exit table tool mode after placing a table
            console.log('Table created and tool deactivated');
        } else if (isDocToolActive) {
            console.log('Doc tool active - creating doc at click position');
            // Create doc at click position
            const reactFlowBounds = (
                event.currentTarget as HTMLElement
            ).getBoundingClientRect();
            const x = event.clientX - reactFlowBounds.left;
            const y = event.clientY - reactFlowBounds.top;

            // Use ReactFlow's built-in coordinate conversion via the viewport
            const pane = document.querySelector('.react-flow__pane') as HTMLElement | null;
            const viewportEl = document.querySelector('.react-flow__viewport') as HTMLElement | null;

            let flowX = x;
            let flowY = y;

            try {
                if (pane && viewportEl) {
                    const paneRect = pane.getBoundingClientRect();
                    const m = getComputedStyle(viewportEl).transform;
                    let zoom = 1, tx = 0, ty = 0;
                    if (m && m !== 'none') {
                        const parts = m.match(/matrix\(([^)]+)\)/);
                        if (parts && parts[1]) {
                            const nums = parts[1].split(',').map(v => parseFloat(v.trim()));
                            if (nums.length >= 6) {
                                zoom = nums[0] || 1;
                                tx = nums[4] || 0;
                                ty = nums[5] || 0;
                            }
                        }
                    }
                    // Account for pane offset and viewport transform
                    const canvasX = x - paneRect.left;
                    const canvasY = y - paneRect.top;
                    flowX = (canvasX - tx) / (zoom || 1);
                    flowY = (canvasY - ty) / (zoom || 1);
                }
            } catch (e) {
                console.error('Error converting coordinates:', e);
                // Fallback: use simple coordinates if conversion fails
                flowX = x;
                flowY = y;
            }

            console.log('Creating doc at position:', { x: flowX, y: flowY + 150 });

            // Use nanoid for unique ID generation
            const docId = nanoid();
            const docNode: Node<any> = {
                id: docId,
                type: 'doc',
                position: { x: flowX, y: flowY + 150 }, // nodeOrigin is [0.5, 0.5], so position is the center. +150 to move down slightly
                data: {
                    content: '<p>Start writing...</p>',
                    docId: docId,
                    width: 800,
                    height: 900,
                    onSave: async (docId: string, content: string) => {
                        // Auto-save to backend
                        try {
                            // TODO: Replace with actual API call
                            // Example: await fetch('/api/doc/save', { method: 'POST', body: JSON.stringify({ docId, content }) });
                            console.log('Saving doc:', docId, content);
                        } catch (error) {
                            console.error('Error saving doc:', error);
                        }
                    },
                },
            };

            setNodes((prevNodes) => [...prevNodes, docNode]);
            setIsDocToolActive(false); // Exit doc tool mode after placing a doc
            console.log('Doc created and tool deactivated');
        } else if (isShapeToolActive && !isDrawing) {
            // Create default size shape on click (without drag)
            console.log('=== CANVAS CLICK - CREATING DEFAULT SHAPE ===');
            const reactFlowBounds = (
                event.currentTarget as HTMLElement
            ).getBoundingClientRect();
            const x = event.clientX - reactFlowBounds.left;
            const y = event.clientY - reactFlowBounds.top;

            console.log('Click position:', { x, y });
            console.log('isDrawing:', isDrawing);

            const newShapeId = `shape-${Date.now()}`;
            const newShape: Node<any> = {
                id: newShapeId,
                type: "shapeNode",
                data: {
                    id: newShapeId,
                    shapeType: selectedShapeType,
                    width: 250,
                    height: 250,
                    fillColor: 'transparent',
                    strokeColor: '#000',
                    strokeWidth: 2,
                    strokeStyle: 'solid',
                    text: '',
                    textColor: '#000',
                    fontSize: 14,
                    fontFamily: 'Arial, sans-serif',
                    isFilled: true,
                    textFormatting: {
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
                    onDelete: handleDeleteNode,
                    onUpdate: handleShapeUpdate,
                    onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateShapeNode(id, data, pos),
                },
                position: { x: x - 125, y: y - 125 }, // Center the shape
                draggable: true,
            };

            setNodes((prevNodes) => [...prevNodes, newShape]);
            setIsShapeToolActive(false); // Exit shape mode after placing a shape
            console.log('=== DEFAULT SHAPE CREATED ===');
            console.log('Shape:', newShape);
        }
    };

    // Add this new function
    const handleStickyNoteCopy = (nodeId: string) => {
        // Use setNodes to access the latest state
        setNodes(currentNodes => {
            const node = currentNodes.find(n => n.id === nodeId);
            if (!node) {
                console.log('handleStickyNoteCopy: Node not found', nodeId);
                return currentNodes;
            }

            console.log('handleStickyNoteCopy: Copying node', nodeId, node);
            handleAutoSaveNotification('Copied sticky note to clipboard', 'success');

            // Store the node in clipboard
            setClipboardContent({
                nodes: [{
                    ...node,
                    data: { ...node.data },
                }],
                isCut: false,
            });

            return currentNodes; // Return unchanged nodes
        });
    };

    const handleStickyNoteCut = (nodeId: string) => {
        setNodes(currentNodes => {
            const node = currentNodes.find(n => n.id === nodeId);
            if (!node) return currentNodes;

            handleAutoSaveNotification('Cut sticky note to clipboard', 'success');

            // Store the node in clipboard
            setClipboardContent({
                nodes: [{
                    ...node,
                    data: { ...node.data },
                }],
                isCut: true,
            });

            // Mark as cut
            return currentNodes.map(n =>
                n.id === nodeId
                    ? { ...n, data: { ...n.data, isCut: true } }
                    : n
            );
        });
    };

    const handleAddStickyNote = (selectedColor?: string) => {
        const defaultColor = "#FBBF24";
        const newNote: Node<any> = {
            id: `sticky-${Date.now()}`,
            type: "stickyNote",
            data: {
                content: "",
                color: selectedColor || defaultColor,
                onDelete: handleDeleteNode,
                onColorChange: handleStickyNoteColorChange,
                onContentChange: handleStickyNoteContentChange,
                onEditingChange: handleStickyNoteEditingChange,
                onSelectionChange: handleStickyNoteSelectionChange,
                onCopyNode: handleStickyNoteCopy,
                onCutNode: handleStickyNoteCut,
                onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
                onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
                onAddCommentAtNode: (targetId: string) => handleStickyNoteAddComment(targetId),
            },
            position: getNextAvailablePosition(),
            draggable: true,
        };

        setNodes((prevNodes) => [...prevNodes, newNote]);
        // Trigger immediate auto-save after adding sticky note
    };

    const handleFileUpload = async (files: FileList) => {
        const imageFiles = Array.from(files).filter(
            (file) =>
                file.type.startsWith("image/") ||
                file.type.startsWith("video/") ||
                file.type === "application/pdf" ||
                file.type.includes("document") ||
                file.type === "text/plain"
        );

        if (imageFiles.length === 0) {
            alert("Please select valid image, video, or document files.");
            return;
        }

        // Create image data objects
        const imageDataPromises = imageFiles.map(async (file): Promise<any> => {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    resolve({
                        file,
                        url: e.target?.result as string,
                        name: file.name,
                        type: file.type,
                    });
                };
                reader.readAsDataURL(file);
            });
        });

        try {
            const imageData = await Promise.all(imageDataPromises);

            if (imageData.length === 1) {
                // Single image node
                const fileType = imageData[0].type;

                const nodeTitle = fileType.includes("pdf")
                    ? "PDF"
                    : fileType.includes("document") || fileType.includes("word")
                        ? "Document"
                        : fileType.includes("video")
                            ? "Video"
                            : "Image";

                const nodeId = `file-${Date.now()}`;

                const newNode: Node<any> = {
                    id: nodeId,
                    type: "imageNode",
                    data: {
                        images: imageData,
                        title: `${nodeTitle}: ${imageData[0].name}`,
                        onDelete: handleDeleteNode,
                        onDeleteFile: (fileIndex: number) =>
                            handleDeleteFile(nodeId, fileIndex),
                        onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
                        onTitleChange: (title: string) => {
                            setNodes(prev => prev.map(node =>
                                node.id === nodeId ? { ...node, data: { ...node.data, title } } : node
                            ));
                        },
                        isBatch: false,
                        isUploading: true,
                        uploadProgress: 0,
                        state: 'uploading',
                    },

                    position: getNextAvailablePosition(),
                    draggable: true,
                };

                setNodes((prevNodes) => [...prevNodes, newNode]);

                // Simulate upload progress
                simulateUploadProgress(nodeId, false);
            } else {
                // Batch upload node
                const nodeId = `batch-${Date.now()}`;
                const newNode: Node<any> = {
                    id: nodeId,
                    type: "imageNode",
                    data: {
                        images: imageData,
                        title: `Batch Upload (${imageData.length} files)`,
                        onDelete: handleDeleteNode,
                        onDeleteFile: (fileIndex: number) =>
                            handleDeleteFile(nodeId, fileIndex),
                        onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
                        onTitleChange: (title: string) => {
                            setNodes(prev => prev.map(node =>
                                node.id === nodeId ? { ...node, data: { ...node.data, title } } : node
                            ));
                        },
                        isBatch: true,
                        isUploading: true,
                        uploadProgress: 0,
                        state: 'uploading',
                    },
                    position: getNextAvailablePosition(),
                    draggable: true,
                };

                setNodes((prevNodes) => [...prevNodes, newNode]);

                // Simulate upload progress
                simulateUploadProgress(nodeId, true);
            }
        } catch (error) {
            console.error("Error processing files:", error);
            alert("Error processing files. Please try again.");
        }
    };

    const simulateUploadProgress = (nodeId: string, isBatch: boolean) => {
        let progress = 0;
        const duration = isBatch ? 3000 : 2000; // Longer for batch uploads
        const incrementInterval = 50; // Update every 50ms
        const incrementAmount = (100 / duration) * incrementInterval;

        const progressInterval = setInterval(() => {
            progress += incrementAmount;

            if (progress >= 100) {
                progress = 100;
                clearInterval(progressInterval);

                // Update node to completed state after upload finishes
                setTimeout(() => {
                    setNodes((prevNodes) =>
                        prevNodes.map((node) =>
                            node.id === nodeId
                                ? {
                                    ...node,
                                    data: {
                                        ...node.data,
                                        isUploading: false,
                                        uploadProgress: 100,
                                        state: 'uploaded',
                                    },
                                }
                                : node
                        )
                    );
                }, 300); // Small delay to show 100% completion
            } else {
                // Update progress
                setNodes((prevNodes) =>
                    prevNodes.map((node) =>
                        node.id === nodeId
                            ? {
                                ...node,
                                data: {
                                    ...node.data,
                                    uploadProgress: Math.round(progress),
                                },
                            }
                            : node
                    )
                );
            }
        }, incrementInterval);
    };

    // Handle AI actions for Agentic mode
    const handleAgenticAction = (action: string, context: any) => {
        console.log('Agentic AI Action:', action, context);

        switch (action) {
            case 'modify_element':
                // Handle element modification
                if (context.element && context.element.id) {
                    setNodes(prevNodes =>
                        prevNodes.map(node => {
                            if (node.id === context.element.id) {
                                // Apply AI modifications to the node
                                const modifications = context.modifications || {};
                                return {
                                    ...node,
                                    data: {
                                        ...node.data,
                                        // Apply specific modifications
                                        title: modifications.title || node.data.title,
                                        content: modifications.content || node.data.content,
                                        color: modifications.color || node.data.color,
                                        // Add AI metadata
                                        aiModified: true,
                                        lastModified: new Date().toISOString(),
                                        aiPrompt: context.prompt,
                                    }
                                };
                            }
                            return node;
                        })
                    );
                }
                break;

            case 'create_elements':
                // Handle creating new elements based on AI suggestions
                const aiResponse = context.description || 'AI Generated Element';
                const newNodeId = `ai-generated-${Date.now()}`;

                // Determine element type based on AI response
                let elementType = 'blankNode';
                let elementTitle = 'AI Generated Element';

                if (aiResponse.toLowerCase().includes('sticky') || aiResponse.toLowerCase().includes('note')) {
                    elementType = 'stickyNote';
                    elementTitle = 'AI Generated Note';
                } else if (aiResponse.toLowerCase().includes('image') || aiResponse.toLowerCase().includes('file')) {
                    elementType = 'imageNode';
                    elementTitle = 'AI Generated Image';
                } else if (aiResponse.toLowerCase().includes('card')) {
                    elementType = 'cardNode';
                    elementTitle = 'AI Generated Card';
                }

                const newNode: Node<any> = {
                    id: newNodeId,
                    type: elementType,
                    data: {
                        title: elementTitle,
                        content: aiResponse,
                        onDelete: handleDeleteNode,
                        aiGenerated: true,
                        createdAt: new Date().toISOString(),
                        aiPrompt: context.prompt,
                        // Add specific data based on element type
                        ...(elementType === 'stickyNote' && {
                            color: '#FBBF24',
                            onContentChange: (id: string, content: string) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === id ? { ...node, data: { ...node.data, content } } : node
                                ));
                            },
                            onColorChange: handleStickyNoteColorChange,
                            onEditingChange: handleStickyNoteEditingChange,
                            onSelectionChange: handleStickyNoteSelectionChange,
                            onCopyNode: handleStickyNoteCopy,
                            onCutNode: handleStickyNoteCut,
                            onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
                            onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
                            onAddCommentAtNode: (targetId: string) => handleStickyNoteAddComment(targetId),
                        }),
                        ...(elementType === 'cardNode' && {
                            description: aiResponse,
                            blockData: { category: 'AI Generated' }
                        }),
                    },
                    position: getNextAvailablePosition(),
                    draggable: true,
                };

                setNodes(prevNodes => [...prevNodes, newNode]);
                break;

            default:
                console.log('Unknown AI action:', action);
        }
    };

    // Handle node selection for context
    const handleNodeSelect = (node: Node<any>) => {
        setSelectedElement(node);
        setAiContext({
            ...aiContext,
            selectedElement: node,
            canvasState: { nodes, edges }
        });
    };

    // Handle node deselection
    const handleNodeDeselect = () => {
        setSelectedElement(null);
        setAiContext({
            ...aiContext,
            selectedElement: null,
            canvasState: { nodes, edges }
        });
    };

    // Handle prompt submission from quick prompt box
    const handlePromptSubmit = (prompt: string, mode: 'ask' | 'agentic') => {
        console.log('BlankCanvasPage handlePromptSubmit called:', {
            prompt,
            mode,
            selectedElement,
            aiContext
        });

        // Update AI context
        setAiContext({
            ...aiContext,
            mode,
            selectedElement,
            canvasState: { nodes, edges }
        });

        if (mode === 'agentic') {
            console.log('Processing agentic mode...');
            // Handle agentic mode - take actions on canvas
            if (selectedElement) {
                console.log('Modifying selected element:', selectedElement);
                // Modify selected element
                handleAgenticAction('modify_element', {
                    element: selectedElement,
                    prompt,
                    context: aiContext
                });
            } else {
                console.log('Creating new elements...');
                // Create new elements
                handleAgenticAction('create_elements', {
                    prompt,
                    context: aiContext
                });
            }
        } else {
            console.log('Processing ask mode...');
            // Handle ask mode - open assistant and respond
            setCurrentPrompt(prompt); // Store the prompt for the Assistant
            setIsAssistantOpen(true);
            // Here you would typically send the prompt to the AI and get a response
            console.log('Opening assistant in ask mode with prompt:', prompt);
        }
    };

    const handleUngroupNodes = (groupId: string) => {
        const groupNode = nodes.find(node => node.id === groupId);

        if (!groupNode || groupNode.type !== 'groupNode') {
            handleAutoSaveNotification('No group node found to ungroup', 'warning');
            return;
        }

        const childrenCount = groupNode.data.children?.length || 0;
        handleAutoSaveNotification(
            `Ungrouped ${childrenCount} node${childrenCount > 1 ? 's' : ''} from group`,
            'success'
        );

        console.log('Ungrouping group:', groupId, 'with children:', groupNode.data.children.length);

        // Restore original nodes with slight offset to avoid overlap
        const restoredNodes = groupNode.data.children.map((child: any, index: number) => ({
            ...child,
            id: child.id, // Ensure we keep the original ID
            position: {
                x: groupNode.position.x + (index % 3) * 50 - 50,
                y: groupNode.position.y + Math.floor(index / 3) * 50,
            },
            data: {
                ...child.data,
                isGrouped: false,
            },
        }));

        console.log('Restored nodes:', restoredNodes.map((n: any) => n.id));

        // Remove group node and add back original nodes
        setNodes((prevNodes) => {
            const filteredNodes = prevNodes.filter(node => node.id !== groupId);
            const finalNodes = [...filteredNodes, ...restoredNodes];
            console.log('Final nodes count:', finalNodes.length);
            return finalNodes;
        });
    };

    const handleRenameGroup = (groupId: string, newTitle: string) => {
        setNodes((prevNodes) =>
            prevNodes.map(node =>
                node.id === groupId
                    ? { ...node, data: { ...node.data, title: newTitle } }
                    : node
            )
        );
    };

    // Context menu handlers
    const handleContextMenuCopy = () => {
        const selectedNodes = nodes.filter(node => node.selected);
        if (selectedNodes.length === 0) {
            handleAutoSaveNotification('No nodes selected to copy', 'warning');
            return;
        }

        handleAutoSaveNotification(
            `Copied ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''} to clipboard`,
            'success'
        );

        // Store all selected nodes in clipboard
        setClipboardContent({
            nodes: selectedNodes.map(node => ({
                ...node,
                data: { ...node.data },
            })),
            isCut: false,
        });
    };

    const handleContextMenuCut = () => {
        const selectedNodes = nodes.filter(node => node.selected);
        if (selectedNodes.length === 0) {
            handleAutoSaveNotification('No nodes selected to cut', 'warning');
            return;
        }

        handleAutoSaveNotification(
            `Cut ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''} to clipboard`,
            'success'
        );

        // Store all selected nodes in clipboard
        setClipboardContent({
            nodes: selectedNodes.map(node => ({
                ...node,
                data: { ...node.data },
            })),
            isCut: true,
        });

        // Mark the nodes as cut (visual indicator)
        setNodes(prevNodes =>
            prevNodes.map(node =>
                node.selected
                    ? { ...node, data: { ...node.data, isCut: true } }
                    : node
            )
        );
    };

    const handleContextMenuPaste = async (position: { x: number; y: number }) => {
        // If we have node clipboard, use it; otherwise try reading plain text from system clipboard
        if (!clipboardContent || !clipboardContent.nodes) {
            try {
                const text = await navigator.clipboard.readText();
                const trimmed = (text || '').trim();
                if (trimmed) {
                    const newNodeId = `text-${Date.now()}`;
                    const defaultFormatting = {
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
                    };
                    const textNode: Node<any> = {
                        id: newNodeId,
                        type: 'textNode',
                        data: {
                            id: newNodeId,
                            content: trimmed,
                            formatting: defaultFormatting,
                            onDelete: handleDeleteNode,
                            onContentChange: (id: string, content: string) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === id ? { ...node, data: { ...node.data, content } } : node
                                ));
                            },
                            onFormattingChange: (id: string, formatting: any) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === id ? { ...node, data: { ...node.data, formatting } } : node
                                ));
                            },
                        },
                        position: { x: position.x, y: position.y },
                        draggable: true,
                        selected: true,
                    };
                    setNodes(prev => [...prev.map(n => ({ ...n, selected: false })), textNode]);
                    handleAutoSaveNotification('Pasted text as a new text node', 'success');
                    return;
                }
            } catch (err) {
                // Ignore clipboard permission errors and fall back to node clipboard
            }
            handleAutoSaveNotification('Nothing to paste - clipboard is empty', 'warning');
            return;
        }

        handleAutoSaveNotification(
            `Pasted ${clipboardContent.nodes.length} node${clipboardContent.nodes.length > 1 ? 's' : ''}`,
            'success'
        );

        // Compute the center of the clipboard selection so we can preserve relative layout
        const cx = clipboardContent.nodes.reduce((sum: number, n: any) => sum + (n.position?.x || 0), 0) / clipboardContent.nodes.length;
        const cy = clipboardContent.nodes.reduce((sum: number, n: any) => sum + (n.position?.y || 0), 0) / clipboardContent.nodes.length;

        const newNodes = clipboardContent.nodes.map((originalNode: any, index: number) => {
            const newNodeId = `pasted-${Date.now()}-${index}`;
            const relX = (originalNode.position?.x || 0) - cx;
            const relY = (originalNode.position?.y || 0) - cy;

            // Final drop position preserves the relative arrangement around the drop point
            const dropPos = { x: position.x + relX, y: position.y + relY };

            // Create node based on type
            let newNode: Node<any>;

            switch (originalNode.type) {
                case 'stickyNote':
                    newNode = {
                        id: newNodeId,
                        type: "stickyNote",
                        data: {
                            content: originalNode.data.content || "",
                            color: originalNode.data.color || "#FBBF24",
                            onDelete: handleDeleteNode,
                            onColorChange: handleStickyNoteColorChange,
                            onContentChange: handleStickyNoteContentChange,
                            onEditingChange: handleStickyNoteEditingChange,
                            onSelectionChange: handleStickyNoteSelectionChange,
                            onCopyNode: handleStickyNoteCopy,
                            onCutNode: handleStickyNoteCut,
                            onPasteAtNode: (targetId: string) => handleStickyNotePasteAtNode(targetId),
                            onDownloadNode: (targetId: string) => handleStickyNoteDownload(targetId),
                            onAddCommentAtNode: (targetId: string) => handleStickyNoteAddComment(targetId),
                        },
                        position: dropPos,
                        draggable: true,
                        selected: true,
                    };
                    break;

                case 'blankNode':
                    newNode = {
                        id: newNodeId,
                        type: "blankNode",
                        data: {
                            id: newNodeId,
                            title: originalNode.data.title || 'Untitled',
                            blockType: originalNode.data.blockType || 'canvas',
                            onDelete: handleDeleteNode,
                            onReplaceWithImageNode: handleReplaceWithImageNode,
                            onCopyNode: handleCopyNode,
                            onCutNode: handleCutNode,
                            onPasteNode: handlePasteNode,
                            clipboardContent: clipboardContent,
                            onTitleChange: (title: string) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                                ));
                            },
                            isExpanded: true,
                            state: 'default',
                        },
                        position: dropPos,
                        selected: true,
                    };
                    break;

                case 'imageNode':
                    newNode = {
                        id: newNodeId,
                        type: "imageNode",
                        data: {
                            ...originalNode.data,
                            onDelete: handleDeleteNode,
                            onDeleteFile: (fileIndex: number) => handleDeleteFile(newNodeId, fileIndex),
                            onDuplicate: (id: string, data: any, pos: { x: number; y: number }) => handleDuplicateImageNode(id, data, pos),
                            onTitleChange: (title: string) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === newNodeId ? { ...node, data: { ...node.data, title } } : node
                                ));
                            },
                        },
                        position: dropPos,
                        draggable: true,
                        selected: true,
                    };
                    break;

                case 'groupNode':
                    newNode = {
                        id: newNodeId,
                        type: "groupNode",
                        data: {
                            id: newNodeId,
                            title: originalNode.data.title || 'Group',
                            children: originalNode.data.children || [],
                            onDelete: handleDeleteNode,
                            onUngroup: handleUngroupNodes,
                            onRename: handleRenameGroup,
                            isExpanded: true,
                        },
                        position: dropPos,
                        draggable: true,
                        selected: true,
                    };
                    break;

                case 'doc':
                    const newDocId = nanoid();
                    const originalTitle = originalNode.data?.title || 'Untitled';
                    const copyTitle = originalTitle.includes('(Copy)') 
                        ? `${originalTitle} (Copy)` 
                        : `${originalTitle} (Copy)`;
                    
                    newNode = {
                        id: newDocId,
                        type: 'doc',
                        position: dropPos,
                        draggable: true,
                        data: {
                            id: newDocId,
                            title: copyTitle,
                            content: originalNode.data?.content || '<p>Start typing here…</p>',
                            docId: newDocId,
                            width: originalNode.data?.width || 800,
                            height: originalNode.data?.height || 900,
                            isHidden: originalNode.data?.isHidden || false,
                            onSave: async (docId: string, content: string) => {
                                try {
                                    console.log('Saving doc:', docId, content);
                                } catch (error) {
                                    console.error('Error saving doc:', error);
                                }
                            },
                            onCopy: handleCopyDocNode,
                            onCut: handleCutDocNode,
                            onDelete: handleDeleteNode,
                            onAddComment: handleDocAddComment,
                            onWrapInSection: handleDocWrapInSection,
                            onSaveTemplate: handleDocSaveTemplate,
                            onReset: handleDocReset,
                            onTitleChange: (nodeId: string, title: string) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === nodeId ? { ...node, data: { ...node.data, title } } : node
                                ));
                            },
                            onContentChange: (nodeId: string, content: string) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === nodeId ? { ...node, data: { ...node.data, content } } : node
                                ));
                            },
                            onToggleHide: (nodeId: string, isHidden: boolean) => {
                                setNodes(prev => prev.map(node =>
                                    node.id === nodeId ? { ...node, data: { ...node.data, isHidden } } : node
                                ));
                            },
                            onEditingChange: handleDocEditingChange,
                        },
                        selected: true,
                    };
                    break;

                default:
                    newNode = {
                        id: newNodeId,
                        type: originalNode.type,
                        data: {
                            ...originalNode.data,
                            onDelete: handleDeleteNode,
                        },
                        position: dropPos,
                        draggable: true,
                        selected: true,
                    };
                    break;
            }

            return newNode;
        });

        // Insert new nodes and ensure only the new nodes are selected
        setNodes((prevNodes) => {
            const deselected = prevNodes.map(n => ({ ...n, selected: false }));
            return [...deselected, ...newNodes];
        });

        // If it was a cut operation, remove the original nodes
        if (clipboardContent.isCut) {
            const originalNodeIds = clipboardContent.nodes.map((n: any) => n.id);
            setNodes(prevNodes => prevNodes.filter(node => !originalNodeIds.includes(node.id)));
            setClipboardContent(null);
        }
    };

    const handleContextMenuDelete = () => {
        const selectedNodes = nodes.filter(node => node.selected);
        if (selectedNodes.length === 0) {
            handleAutoSaveNotification('No nodes selected to delete', 'warning');
            return;
        }

        // Build deletion set; cascade for mind map nodes (delete all descendants)
        const toDelete = new Set<string>(selectedNodes.map(n => n.id));
        const mindmapRoots = selectedNodes.filter(n => n.type === 'mindMapNode');
        if (mindmapRoots.length > 0) {
            const queue: string[] = mindmapRoots.map(n => n.id);
            while (queue.length) {
                const curr = queue.shift() as string;
                edges.forEach(e => {
                    if (e.source === curr) {
                        if (!toDelete.has(e.target)) {
                            toDelete.add(e.target);
                            queue.push(e.target);
                        }
                    }
                });
            }
        }

        handleAutoSaveNotification(
            `Deleted ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''}`,
            'success'
        );

        setNodes((prevNodes) => prevNodes.filter((node) => !toDelete.has(node.id)));
        setEdges((prevEdges) => prevEdges.filter((edge) => !toDelete.has(edge.source) && !toDelete.has(edge.target)));
    };

    const handleContextMenuGroup = () => {
        const selectedNodes = nodes.filter(node => node.selected);

        if (selectedNodes.length < 2) {
            handleAutoSaveNotification('Select at least 2 nodes to create a group', 'warning');
            return;
        }

        handleAutoSaveNotification(
            `Grouped ${selectedNodes.length} nodes together`,
            'success'
        );

        // Calculate the bounding box of selected nodes
        const minX = Math.min(...selectedNodes.map(node => node.position.x));
        const minY = Math.min(...selectedNodes.map(node => node.position.y));

        // Create a new group node
        const groupId = `group-${Date.now()}`;
        const groupNode: Node<any> = {
            id: groupId,
            type: 'groupNode',
            data: {
                id: groupId,
                title: `Group (${selectedNodes.length} items)`,
                children: selectedNodes,
                onDelete: handleDeleteNode,
                onUngroup: handleUngroupNodes,
                onRename: handleRenameGroup,
                isExpanded: true,
            },
            position: {
                x: minX,
                y: minY,
            },
            draggable: true,
        };

        // Remove grouped nodes and add the group node
        const selectedNodeIds = selectedNodes.map(node => node.id);
        setNodes(prevNodes => [
            ...prevNodes.filter(node => !selectedNodeIds.includes(node.id)),
            groupNode,
        ]);

        // Remove any edges connected to grouped nodes
        setEdges(prevEdges =>
            prevEdges.filter(
                edge => !selectedNodeIds.includes(edge.source) && !selectedNodeIds.includes(edge.target)
            )
        );
    };

    const handleContextMenuDownload = async () => {
        if (!canvasElementRef.current || !projectId) return;

        try {
            const screenshot = await captureCanvasScreenshot(canvasElementRef.current);

            // Create download link
            const link = document.createElement('a');
            link.download = `${projectName || 'canvas'}-${new Date().toISOString().split('T')[0]}.png`;
            link.href = screenshot;
            link.click();

            handleAutoSaveNotification('Canvas downloaded successfully', 'success');
        } catch (error) {
            console.error('Error downloading canvas:', error);
            handleAutoSaveNotification('Failed to download canvas', 'error');
        }
    };

    const handleContextMenuAddComment = (position: { x: number; y: number }) => {
        // Trigger the comment system at the given canvas position
        setCommentClickPosition(position);
        setIsCommentMode(true);
        setTriggerCommentMode(true);
    };

    const handleContextMenuWrapInSection = () => {
        const selectedNodes = nodes.filter(node => node.selected);

        if (selectedNodes.length === 0) {
            handleAutoSaveNotification('No nodes selected to wrap in section', 'warning');
            return;
        }

        handleAutoSaveNotification(
            `Wrapped ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''} in a section`,
            'success'
        );

        // Calculate the bounding box of selected nodes
        const minX = Math.min(...selectedNodes.map(node => node.position.x));
        const minY = Math.min(...selectedNodes.map(node => node.position.y));
        const maxX = Math.max(...selectedNodes.map(node => node.position.x + 250)); // Approximate width
        const maxY = Math.max(...selectedNodes.map(node => node.position.y + 200)); // Approximate height

        // Create a section/group node (using groupNode type with isSection flag)
        const sectionId = `section-${Date.now()}`;
        const sectionNode: Node<any> = {
            id: sectionId,
            type: 'groupNode',
            data: {
                id: sectionId,
                title: `Section (${selectedNodes.length} items)`,
                children: selectedNodes,
                onDelete: handleDeleteNode,
                onUngroup: handleUngroupNodes,
                onRename: handleRenameGroup,
                isExpanded: true,
                isSection: true,
            },
            position: {
                x: minX - 20,
                y: minY - 40,
            },
            style: {
                width: maxX - minX + 40,
                height: maxY - minY + 60,
            },
            draggable: true,
        };

        // Remove grouped nodes and add the section node
        const selectedNodeIds = selectedNodes.map(node => node.id);
        setNodes(prevNodes => [
            ...prevNodes.filter(node => !selectedNodeIds.includes(node.id)),
            sectionNode,
        ]);

        // Remove any edges connected to wrapped nodes
        setEdges(prevEdges =>
            prevEdges.filter(
                edge => !selectedNodeIds.includes(edge.source) && !selectedNodeIds.includes(edge.target)
            )
        );
    };

    // Keyboard shortcuts for context menu actions
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const isMac = navigator.platform.toLowerCase().includes('mac');
            const modifier = isMac ? event.metaKey : event.ctrlKey;

            // Don't trigger shortcuts if user is typing in an input/textarea
            const target = event.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
                return;
            }

            if (modifier) {
                switch (event.key.toLowerCase()) {
                    case 'c':
                        event.preventDefault();
                        handleContextMenuCopy();
                        break;
                    case 'x':
                        event.preventDefault();
                        handleContextMenuCut();
                        break;
                    case 'v':
                        event.preventDefault();
                        // Prefer pasting at the current selection center to preserve context
                        const sel = nodes.filter(n => n.selected);
                        if (sel.length > 0) {
                            const cx = sel.reduce((s, n) => s + n.position.x, 0) / sel.length;
                            const cy = sel.reduce((s, n) => s + n.position.y, 0) / sel.length;
                            handleContextMenuPaste({ x: cx, y: cy });
                        } else {
                            // Fallback to viewport center approximation
                            const canvasCenter = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
                            handleContextMenuPaste(canvasCenter);
                        }
                        break;
                    case 'g':
                        if (event.shiftKey) {
                            // Cmd/Ctrl + Shift + G = Ungroup
                            event.preventDefault();
                            const groupNode = nodes.find(node => node.selected && node.type === 'groupNode');
                            if (groupNode) {
                                handleUngroupNodes(groupNode.id);
                            } else {
                                handleAutoSaveNotification('No group node selected to ungroup', 'warning');
                            }
                        } else {
                            // Cmd/Ctrl + G = Group
                            event.preventDefault();
                            handleContextMenuGroup();
                        }
                        break;
                    case 'd':
                        event.preventDefault();
                        handleContextMenuDownload();
                        break;
                    case 'm':
                        event.preventDefault();
                        // Add comment at canvas center
                        const center = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
                        handleContextMenuAddComment(center);
                        break;
                }
            } else if (event.key === 'Delete' || event.key === 'Backspace') {
                // Only handle Delete/Backspace when not in input fields
                if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA' && !target.isContentEditable) {
                    event.preventDefault();
                    handleContextMenuDelete();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [nodes, clipboardContent]);

    const drawerWidth = 340;

    // Comment system handlers (fallback/local state like Blank Canvas)
    const commentPositionHandlerRef = useRef<((nodeId: string, newPosition: { x: number; y: number }) => void) | null>(null);

    const handleAddComment = (comment: Omit<Comment, 'id' | 'createdAt'>) => {
        const newComment: Comment = {
            ...comment,
            id: `comment-${Date.now()}`,
            createdAt: new Date().toISOString(),
            originalPosition: comment.originalPosition || comment.position,
        };
        setComments(prev => [...prev, newComment]);
    };

    const handleUpdateComment = (id: string, updates: Partial<Comment>) => {
        setComments(prev => prev.map(comment =>
            comment.id === id ? { ...comment, ...updates } : comment
        ));
    };

    const handleDeleteComment = (id: string) => {
        setComments(prev => prev.filter(comment => comment.id !== id));
    };

    const handleAddReply = (commentId: string, reply: string) => {
        const newReply: Comment = {
            id: `reply-${Date.now()}`,
            text: reply,
            position: { x: 0, y: 0 },
            originalPosition: { x: 0, y: 0 },
            author: {
                name: "Current User",
                avatar: undefined,
            },
            timestamp: 'a few seconds ago',
            createdAt: new Date().toISOString(),
        };
        setComments(prev => prev.map(comment =>
            comment.id === commentId
                ? { ...comment, replies: [...(comment.replies || []), newReply] }
                : comment
        ));
    };

    const handleCommentPositionHandlerRegistration = useCallback((handler: (nodeId: string, newPosition: { x: number; y: number }) => void) => {
        commentPositionHandlerRef.current = handler;
    }, []);

    const handleNodePositionChange = useCallback((nodeId: string, newPosition: { x: number; y: number }) => {
        if (commentPositionHandlerRef.current) {
            commentPositionHandlerRef.current(nodeId, newPosition);
        }
    }, []);

    // Show loading screen while loading project
    if (isLoadingProject) {
        return (
            <Box sx={{
                display: "flex",
                height: "100vh",
                flexDirection: "column",
                background: "#F2F2F3",
                justifyContent: "center",
                alignItems: "center"
            }}>
                <CssBaseline />
                <CircularProgress size={60} sx={{ color: "#2B776E", mb: 2 }} />
                <Typography sx={{
                    fontFamily: "Space Grotesk, sans-serif",
                    fontSize: "1.125rem",
                    color: "#575757"
                }}>
                    Loading project...
                </Typography>
            </Box>
        );
    }

    // Auto-save internal canvas data to the parent node in the main project
    useEffect(() => {
        const saveInternalCanvasData = async () => {
            if (projectId && nodeId && isProjectCreated && (nodes.length > 0 || edges.length > 0)) {
                try {
                    console.log('Saving internal canvas data to parent node...');

                    // Get the current project data
                    const project = await getProjectById(projectId);

                    if (project && project.canvasData && project.canvasData.nodes) {
                        // Find and update the parent node with internal canvas data
                        const updatedNodes = project.canvasData.nodes.map((node: any) => {
                            if (node.id === nodeId) {
                                return {
                                    ...node,
                                    data: {
                                        ...node.data,
                                        internalCanvasData: {
                                            nodes,
                                            edges,
                                            lastModified: new Date().toISOString(),
                                        }
                                    }
                                };
                            }
                            return node;
                        });

                        // Save the updated canvas data back to the project
                        const updatedCanvasData = {
                            ...project.canvasData,
                            nodes: updatedNodes
                        };

                        await autoSaveCanvas(projectId, updatedCanvasData);
                        console.log('Internal canvas data saved to parent node successfully');

                        // Also save to localStorage as backup
                        localStorage.setItem(`internal-canvas-${nodeId}`, JSON.stringify({ nodes, edges }));
                    }
                } catch (error) {
                    console.error('Failed to save internal canvas data to parent node:', error);
                    // Fallback to localStorage only
                    localStorage.setItem(`internal-canvas-${nodeId}`, JSON.stringify({ nodes, edges }));
                }
            }
        };

        // Debounce the save operation
        const timeoutId = setTimeout(saveInternalCanvasData, 2000);

        return () => {
            clearTimeout(timeoutId);
        };
    }, [nodes, edges, projectId, nodeId, isProjectCreated]);

    // Load internal canvas data from the main project
    useEffect(() => {
        const loadInternalCanvasData = async () => {
            if (projectId && nodeId) {
                try {
                    console.log('Loading internal canvas data from main project...');
                    const project = await getProjectById(projectId);

                    if (project && project.canvasData && project.canvasData.nodes) {
                        // Find the specific node that contains the internal canvas data
                        const parentNode = project.canvasData.nodes.find((node: any) => node.id === nodeId);

                        if (parentNode && parentNode.data && parentNode.data.internalCanvasData) {
                            console.log('Loading internal canvas data:', parentNode.data.internalCanvasData);
                            setNodes(parentNode.data.internalCanvasData.nodes || []);
                            setEdges(parentNode.data.internalCanvasData.edges || []);
                        } else {
                            console.log('No internal canvas data found for node:', nodeId);
                            // Try to load from localStorage as fallback (for backward compatibility)
                            const savedData = localStorage.getItem(`internal-canvas-${nodeId}`);
                            if (savedData) {
                                try {
                                    const data = JSON.parse(savedData);
                                    setNodes(data.nodes || []);
                                    setEdges(data.edges || []);
                                    console.log('Loaded internal canvas data from localStorage (fallback)');
                                } catch (error) {
                                    console.error('Failed to load internal canvas data from localStorage:', error);
                                }
                            }
                        }
                    }
                } catch (error) {
                    console.error('Failed to load project data:', error);
                    // Fallback to localStorage
                    const savedData = localStorage.getItem(`internal-canvas-${nodeId}`);
                    if (savedData) {
                        try {
                            const data = JSON.parse(savedData);
                            setNodes(data.nodes || []);
                            setEdges(data.edges || []);
                            console.log('Loaded internal canvas data from localStorage (fallback)');
                        } catch (error) {
                            console.error('Failed to load internal canvas data from localStorage:', error);
                        }
                    }
                }
            }
        };

        // Only load internal canvas data if we have both projectId and nodeId
        if (projectId && nodeId && !isLoadingProject) {
            loadInternalCanvasData();
        }
    }, [projectId, nodeId, isLoadingProject, setNodes, setEdges]);

    // Debug logging
    console.log('Internal Canvas Page Loaded');
    console.log('Node ID:', nodeId);
    console.log('Project ID:', projectId);
    console.log('Node Name:', nodeName);
    console.log('Canvas Name:', canvasName);
    console.log('Current URL:', window.location.href);


    // Add global click handler as fallback for React Flow click interception
    useEffect(() => {
        const handleGlobalClick = (event: MouseEvent) => {
            if (isShapeToolActive) {
                // Check if click is on the canvas area
                const canvasElement = document.querySelector('.react-flow');
                if (canvasElement && canvasElement.contains(event.target as Element)) {
                    // Create shape at global click position
                    const rect = canvasElement.getBoundingClientRect();
                    const x = event.clientX - rect.left;
                    const y = event.clientY - rect.top;

                    const newId = `shape-${Date.now()}`;
                    const newShape: Node<any> = {
                        id: newId,
                        type: "shapeNode",
                        data: {
                            id: newId,
                            shapeType: selectedShapeType,
                            width: 250,
                            height: 250,
                            fillColor: 'transparent',
                            strokeColor: selectedShapeType === 'arrow' ? '#2B776E' : '#000',
                            strokeWidth: 2,
                            strokeStyle: selectedShapeType === 'arrow' ? 'dashed' : 'solid',
                            text: '',
                            textColor: '#000',
                            fontSize: 14,
                            fontFamily: 'Arial, sans-serif',
                            isFilled: true,
                            textFormatting: {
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
                            onDelete: handleDeleteNode,
                            onUpdate: handleShapeUpdate,
                        },
                        // nodeOrigin is center; set to click point
                        position: { x, y },
                        draggable: true,
                    };

                    setNodes((prevNodes) => [...prevNodes, newShape]);
                    setIsShapeToolActive(false);
                }
            }
        };

        if (isShapeToolActive) {
            document.addEventListener('click', handleGlobalClick);
            return () => {
                document.removeEventListener('click', handleGlobalClick);
            };
        }
    }, [isShapeToolActive, selectedShapeType, handleDeleteNode, handleShapeUpdate, setNodes]);


    const {
        internalCanvasSelectedTool,
    } = useCanvasStore();

    const handleBack = async () => {
        // Capture canvas content as thumbnail before going back
        if (canvasElementRef.current) {
            try {
                const canvas = await html2canvas(canvasElementRef.current, {
                    backgroundColor: '#f8f9fa',
                    scale: 0.5, // Smaller thumbnail
                    useCORS: true,
                    allowTaint: true
                });

                const thumbnailDataUrl = canvas.toDataURL('image/png');

                // Store thumbnail in localStorage with nodeId as key
                if (nodeId) {
                    localStorage.setItem(`canvas-thumbnail-${nodeId}`, thumbnailDataUrl);
                }

                console.log('Canvas thumbnail captured and stored');
            } catch (error) {
                console.error('Error capturing canvas thumbnail:', error);
            }
        }
        // Navigate back to blank canvas with projectId
        const backUrl = projectId ? `/blank-canvas?projectId=${projectId}` : '/blank-canvas';
        navigate(backUrl);
    };

    const handleCanvasNameChange = async (newName: string) => {
        try {
            if (projectId) {
                // Extract just the canvas name part (before the " / ")
                const canvasNameOnly = newName.split(' / ')[0];

                // Update the project name in the backend
                await updateProjectById(projectId, {
                    project_name: canvasNameOnly
                });

                console.log('Canvas name updated:', canvasNameOnly);

                // Store the updated name in localStorage for persistence
                localStorage.setItem(`canvas-name-${projectId}`, canvasNameOnly);
            }
        } catch (error) {
            console.error('Failed to update canvas name:', error);
        }
    };

    return (
        <Box className={isCommentMode ? 'comment-mode-cursor' : ''} sx={{ position: 'relative', height: '100vh', overflow: 'hidden', background: "#F2F2F3" }}>
            <CssBaseline />

            {/* Floating Top Bar */}
            <InternalCanvasTopBar
                onBack={handleBack}
                nodeId={nodeId}
                nodeName={nodeName}
                canvasName={canvasName}
                onCanvasNameChange={handleCanvasNameChange}
            />

            {/* Floating Left Controls */}
            <InternalCanvasLeftControls
                togglePropmtBox={toggleAssistant}
                onAddBlockClick={toggleLibrary}
                onAddStickyNote={handleAddStickyNote}
                onAddUploadNode={handleAddUploadNode}
                onToggleCommentMode={handleToggleCommentMode}
                onTextToolClick={handleTextToolClick}
                onShapeToolClick={handleShapeToolClick}
                onMindMapToolClick={handleMindMapToolClick}
                onToolSelect={handleToolSelect}
                isCommentMode={isCommentMode}
                isLibraryOpen={isLibraryOpen}
                isAssistantOpen={isAssistantOpen}
            />

            {/* Main Canvas Area with ReactFlow */}
            <InternalCanvasArea
                ref={canvasElementRef}
                nodes={nodes}
                edges={edges}
                setNodes={setNodes}
                setEdges={setEdges}
                nodeTypes={nodeTypes}
                onCanvasClick={handleCanvasClick}
                isCommentMode={isCommentMode}
                isLiabraryOpen={isLibraryOpen}
                isAssistantOpen={isAssistantOpen}
                isShapeToolActive={isShapeToolActive}
                onNodeSelect={handleNodeSelect}
                onNodeDeselect={handleNodeDeselect}
                onPromptSubmit={handlePromptSubmit}
                onDuplicateNode={handleDuplicateNode}
                onContextMenuCopy={handleContextMenuCopy}
                onContextMenuCut={handleContextMenuCut}
                onContextMenuPaste={handleContextMenuPaste}
                onContextMenuDelete={handleContextMenuDelete}
                onContextMenuGroup={handleContextMenuGroup}
                onContextMenuUngroup={handleUngroupNodes}
                onContextMenuDownload={handleContextMenuDownload}
                onContextMenuAddComment={handleContextMenuAddComment}
                onContextMenuWrapInSection={handleContextMenuWrapInSection}
                hasClipboard={clipboardContent !== null}
                isTextToolActive={isTextToolActive}
                isTableToolActive={isTableToolActive}
                onShapeMouseDown={handleShapeMouseDown}
                onShapeMouseMove={handleShapeMouseMove}
                onShapeMouseUp={handleShapeMouseUp}
                onNodePositionChange={handleNodePositionChange}
                commentSystem={
                    <CommentSystem
                        initialComments={comments}
                        onAddComment={handleAddComment}
                        onUpdateComment={handleUpdateComment}
                        onDeleteComment={handleDeleteComment}
                        onAddReply={handleAddReply}
                        triggerCommentMode={triggerCommentMode}
                        onCommentModeTriggered={() => setTriggerCommentMode(false)}
                        clickPosition={commentClickPosition}
                        onCommentPlaced={() => { setTriggerCommentMode(false); setCommentClickPosition(null); }}
                        isCommentMode={isCommentMode}
                        nodes={nodes}
                        onNodePositionChange={handleCommentPositionHandlerRegistration}
                        currentUser={{ name: "Internal User" }}
                    />
                }
            />

            {/* Drawing Preview - Only show while actively drawing (simple dashed box) */}
            {isDrawing && (
                <Box
                    sx={{
                        position: 'fixed',
                        left: Math.min(drawStartPosition.x, drawCurrentPosition.x),
                        top: Math.min(drawStartPosition.y, drawCurrentPosition.y),
                        width: Math.abs(drawCurrentPosition.x - drawStartPosition.x),
                        height: Math.abs(drawCurrentPosition.y - drawStartPosition.y),
                        border: '2px dashed #666',
                        backgroundColor: 'rgba(0, 0, 0, 0.03)',
                        pointerEvents: 'none',
                        zIndex: 1000,
                        borderRadius: selectedShapeType === 'ellipse' ? '50%' : '4px'
                    }}
                />
            )}


            {/* Assistant Integration */}
            <Assistant
                open={isAssistantOpen}
                onClose={toggleAssistant}
                isLibraryOpen={isLibraryOpen}
                selectedElement={selectedElement}
                canvasState={{ nodes, edges }}
                onAgenticAction={handleAgenticAction}
                initialPrompt={currentPrompt}
            />

            {/* File Input */}
            <input
                type="file"
                ref={inputRef}
                onChange={handleFileChange}
                multiple
                style={{
                    display: "none"
                }}
            />

            {/* Chat Full Screen Mode */}
            {isChatFullScreen && (
                <InputFooter
                    model={model}
                    onModelChange={handleModelChange}
                    onSendMessage={(message, selectedModel) => {
                        console.log('Sending message:', message, 'with model:', selectedModel);
                    }}
                    isLoading={false}
                />
            )}

            {isChatFullScreen && (
                <IconButton
                    sx={{
                        position: "absolute",
                        top: 60,
                        right: 30,
                        zIndex: 2001,
                    }}
                    onClick={() => {
                        setIsChatFullScreen(false);
                    }}
                >
                    <Close />
                </IconButton>
            )}

            {/* Before Assistant */}
            {!isChatFullScreen && (
                <BeforeAssistant
                    isLiabraryOpen={isLibraryOpen}
                    isAssistantOpen={isAssistantOpen}
                    selectedElement={selectedElement}
                    onPromptSubmit={handlePromptSubmit}
                />
            )}

            {isChatFullScreen && isVoiceChatOpen && (
                <Box
                    sx={{
                        position: "fixed", // <-- important
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        zIndex: 2000, // higher than all
                    }}
                >
                    <VoiceAssistant />
                </Box>
            )}
            {/* Text Tool */}
            {isTextToolActive && (
                <TextTool
                    position={textToolPosition}
                    onMouseLeave={handleTextToolMouseLeave}
                    onTextSubmit={handleTextSubmit}
                    onCancel={handleTextToolCancel}
                />
            )}

            {/* Notification Snackbar */}
            <Snackbar
                open={notificationOpen}
                autoHideDuration={3000}
                onClose={handleNotificationClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                sx={{ zIndex: 9999 }}
            >
                <Alert
                    onClose={handleNotificationClose}
                    severity={notificationSeverity}
                    sx={{ width: '100%' }}
                >
                    {notificationMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default InternalCanvasPage;
