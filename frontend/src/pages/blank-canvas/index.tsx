// BlankCanvasPage.tsx
import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { Box, CssBaseline, IconButton, CircularProgress, Typography, Alert, AlertColor, Snackbar } from "@mui/material";
import TopBar from "../../components/BlankCanvas/TopBar";
import LeftControls from "../../components/BlankCanvas/LeftControls";
import { Node, Edge } from "@xyflow/react";
import CardNode from "../../components/BlankCanvas/CardNode";
import ImageNode from "../../components/BlankCanvas/ImageNode";
import BlockLibrary from "../../components/BlankCanvas/BlockLibrary";
import CanvasArea from "../../components/BlankCanvas/CanvasArea";
import StickyNoteWrapper from "../../components/BlankCanvas/StickyNoteWrapper";
import Assistant from "../../components/BlankCanvas/Assistant/Assistant";
import InputFooter from "../../components/BlankCanvas/Assistant/InputFooter";
import { useUser } from "../../context/UserContext";
import { Close } from "@mui/icons-material";
import VoiceAssistant from "../../components/BlankCanvas/Assistant/VoiceAssistant";
import BlankNode from "../../components/BlankCanvas/BlankNode";
import BeforeAssistant from "../../components/BlankCanvas/BeforeAssistant";
import GroupNode from "../../components/BlankCanvas/GroupNode";
import { useImmediateAutoSave } from "../../hooks/useImmediateAutoSave";
import { useAutoSave } from "../../hooks/useAutoSave";
import { createProject, updateProjectById, getProjectById } from "../../api/projects";
import { captureCanvasScreenshot } from "../../utils/canvasCapture";
import html2canvas from "html2canvas";
import { useSearchParams } from "react-router-dom";
import { getKeyboardModifier } from "../../utils/functions";
import { CommentSystem, Comment } from "../../components/BlankCanvas/Comments";
import "../../styles/commentCursor.css";


// Register the custom nodes
const nodeTypes: any = {
  cardNode: CardNode,
  stickyNote: StickyNoteWrapper,
  imageNode: ImageNode,
  blankNode: BlankNode,
  groupNode: GroupNode,
};

const BlankCanvasPage = () => {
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
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [model, setModel] = useState("");
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [nodes, setNodes] = useState<Node<any>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [clipboardContent, setClipboardContent] = useState<any>(null);
  const [, setEditingStickyNotes] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState<Comment[]>([]);
  const [triggerCommentMode, setTriggerCommentMode] = useState(false);
  const [isCommentMode, setIsCommentMode] = useState(false);
  const [commentClickPosition, setCommentClickPosition] = useState<{ x: number; y: number } | null>(null);

  // Project state management
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("Untitled");
  const [isProjectCreated, setIsProjectCreated] = useState(false);
  const [isLoadingProject, setIsLoadingProject] = useState(false);

  // Auto-save status (internal tracking only)
  const [, setAutoSaveStatus] = useState<'saving' | 'saved' | 'error' | 'idle'>('idle');

  // Notification state
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationSeverity, setNotificationSeverity] = useState<AlertColor>('success');

  const inputRef = useRef<HTMLInputElement>(null);
  const isCreatingProjectRef = useRef(false);
  const canvasElementRef = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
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
    comments,
    isEnabled: isProjectCreated,
    debounceMs: 3000,
    canvasElementRef,
  });

  // Manual save hook for Ctrl/Cmd+S with notifications
  const { triggerAutoSave } = useImmediateAutoSave({
    projectId,
    nodes,
    edges,
    comments,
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
              // Attach handlers to nodes loaded from storage
              const nodesWithHandlers = attachHandlersToNodes(project.canvasData.nodes || []);
              setNodes(nodesWithHandlers);
              setEdges(project.canvasData.edges || []);
              console.log('Loaded canvas data:', project.canvasData);
            }

            // Load comments from project level (not canvasData level)
            if (project.comments && project.comments.length > 0) {
              // Migrate existing comments to include originalPosition if missing
              const migratedComments = project.comments.map((comment: any) => ({
                ...comment,
                originalPosition: comment.originalPosition || comment.position, // Use position if originalPosition is missing
                // Ensure replies have the correct structure
                replies: comment.replies ? comment.replies.map((reply: any) => ({
                  id: reply.id,
                  text: reply.text,
                  author: reply.author,
                  timestamp: reply.timestamp,
                  // Remove any extra fields that might cause issues
                })) : []
              }));
              setComments(migratedComments);
              console.log('Loaded comments:', migratedComments);
              console.log('Comments count:', migratedComments.length);
            } else {
              // Clear comments if none exist
              setComments([]);
              console.log('No comments found in project');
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
  console.log('nodes', nodes);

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
          onAddComment: () => handleAddCommentAtNode(newNodeId),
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
          onAddComment: () => handleAddCommentAtNode(newNodeId),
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
        onAddComment: () => {
          console.log('BlankNode onAddComment called for nodeId:', newNodeId);
          handleAddCommentAtNode(newNodeId);
        },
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
        onAddComment: () => handleAddCommentAtNode(nodeData.id),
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
        onAddComment: () => handleAddCommentAtNode(`pasted-${Date.now()}`),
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
        onAddComment: () => handleAddCommentAtNode(newNodeId),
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
            onAddCommentAtNode: handleAddCommentAtNode,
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
            onAddComment: () => handleAddCommentAtNode(newNodeId),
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
            onAddComment: () => handleAddCommentAtNode(newNodeId),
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

  const handleStickyNoteColorChange = useCallback((nodeId: string, color: any) => {
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, color } } : node
      )
    );
  }, []);

  // Sticky note toolbar actions
  const handleStickyNotePasteAtNode = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    handleContextMenuPaste(node.position);
  };


  const handleStickyNoteDownload = (nodeId: string) => {
    console.log('Download function called for nodeId:', nodeId);

    // Use setNodes to access the current state
    setNodes(currentNodes => {
      const node = currentNodes.find(n => n.id === nodeId);
      if (!node) {
        console.error('Node not found:', nodeId, 'Available nodes:', currentNodes.map(n => n.id));
        handleAutoSaveNotification('Download failed: Node not found', 'error');
        return currentNodes; // Return unchanged nodes
      }

      console.log('Found node:', node);

      // Continue with the download logic asynchronously
      downloadStickyNoteAsPNG(nodeId, node);

      return currentNodes; // Return unchanged nodes
    });
  };

  const downloadStickyNoteAsPNG = (nodeId: string, node: Node<any>) => {
    try {
      // Find the DOM element for this sticky note by data-id
      const nodeElement = document.querySelector(`[data-id="${nodeId}"]`) as HTMLElement | null;
      if (!nodeElement) {
        console.error('DOM element not found for nodeId:', nodeId);
        handleAutoSaveNotification('Download failed: Element not found', 'error');
        return;
      }

      console.log('Found DOM element:', nodeElement);

      // Target the inner note container to avoid selection outlines
      const captureTarget = nodeElement.querySelector('[data-is-resizing]') as HTMLElement || nodeElement;
      console.log('Capture target:', captureTarget);

      // Show loading notification
      handleAutoSaveNotification('Preparing PNG download...', 'info');

      // Add a small delay to ensure the notification is shown
      setTimeout(() => {
        html2canvas(captureTarget, {
          backgroundColor: null, // Transparent background to preserve note color
          scale: 2, // High quality
          useCORS: true,
          allowTaint: true,
          logging: false,
          height: captureTarget.offsetHeight,
          width: captureTarget.offsetWidth,
          onclone: (doc) => {
            try {
              // Ensure cloned node has no selection outline or interactive elements
              const el = doc.querySelector(`[data-id="${nodeId}"]`) as HTMLElement | null;
              if (el) {
                // Remove selection states
                el.style.outline = 'none';
                el.classList.remove('selected');
                el.style.transform = 'scale(1)';
                el.style.transition = 'none';

                // Remove toolbar and interactive elements
                const toolbar = el.querySelector('[data-toolbar="true"]');
                if (toolbar) {
                  toolbar.style.display = 'none';
                }

                // Remove drag handles and resize handles
                const dragHandle = el.querySelector('[data-testid="drag-handle"]');
                if (dragHandle) {
                  dragHandle.style.display = 'none';
                }

                const resizeHandles = el.querySelectorAll('[data-resize-handle]');
                resizeHandles.forEach(handle => {
                  (handle as HTMLElement).style.display = 'none';
                });

                // Ensure clean appearance
                const mainContainer = el.querySelector('[data-is-resizing]') as HTMLElement;
                if (mainContainer) {
                  mainContainer.style.outline = 'none';
                  mainContainer.style.border = mainContainer.style.border || 'none';
                }
              }
            } catch (cloneErr) {
              console.warn('Error in onclone:', cloneErr);
            }
          }
        }).then((canvas) => {
          console.log('Canvas created successfully:', canvas);

          try {
            // Convert to PNG blob with high quality
            canvas.toBlob((blob) => {
              if (!blob) {
                console.error('Failed to create PNG blob from canvas');
                handleAutoSaveNotification('Download failed: Could not create PNG image', 'error');
                return;
              }

              console.log('PNG blob created, starting download');
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;

              // Generate a more descriptive filename
              const content = node.data?.content || 'untitled';
              const safeContent = content.replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 30);
              const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
              a.download = `sticky-note-${safeContent ? `${safeContent.trim().replace(/\s+/g, '-')}-` : ''}${timestamp}.png`;

              a.style.display = 'none';
              document.body.appendChild(a);

              // Trigger the download
              a.click();

              // Clean up
              setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }, 100);

              handleAutoSaveNotification('Sticky note downloaded as PNG successfully!', 'success');
            }, 'image/png', 1.0); // Maximum quality PNG
          } catch (blobErr) {
            console.error('Error creating PNG blob:', blobErr);
            handleAutoSaveNotification('Download failed: Could not create PNG file', 'error');
          }
        }).catch((err) => {
          console.error('Failed to capture sticky note as PNG:', err);
          handleAutoSaveNotification('PNG download failed: ' + err.message, 'error');
        });
      }, 100);

    } catch (err: any) {
      console.error('Unexpected error in PNG download function:', err);
      handleAutoSaveNotification('PNG download failed: Unexpected error', 'error');
    }
  };



  const handleStickyNoteContentChange = useCallback((nodeId: string, content: string) => {
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, content } } : node
      )
    );
  }, []);

  const handleStickyNoteEditingChange = useCallback((nodeId: string, isEditing: boolean) => {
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
        node.id === nodeId ? { ...node, draggable: !isEditing } : node
      )
    );
  }, []);

  const handleStickyNoteSelectionChange = useCallback((nodeId: string, isSelected: boolean) => {
    // Update the node's draggable property based on selection
    // When selected, disable dragging so resize handles work immediately
    setNodes((prevNodes) =>
      prevNodes.map((node) =>
        node.id === nodeId ? { ...node, draggable: !isSelected } : node
      )
    );
  }, []);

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

  // const handleLinkAdd = (url: string) => {
  //   // Handle link addition logic here
  //   console.log("Adding link:", url);
  //   // You can create a new node for the link or handle it as needed
  // };

  // const handleExternalConnect = () => {
  //   // Handle external tool connection logic here
  //   console.log("Connecting external tools");
  // };

  const handleCanvasClick = (event: React.MouseEvent, position?: { x: number; y: number }) => {
    console.log('Canvas clicked. isCommentMode:', isCommentMode);

    // Handle comment placement when in comment mode
    if (isCommentMode) {
      console.log('In comment mode - checking for active comments first');

      // First, check if there are any active comments that should be closed
      // The comment system will handle this via its global click handler
      // We should NOT create a new comment on the first click if a comment detail is open
      // The comment system's global click handler will close the active comment,
      // and on the next click we can create a new comment

      // Only proceed with comment creation if no comment details are open
      // This is now handled by the comment system's global click handler
      console.log('In comment mode - placing comment at canvas position');
      // Calculate the position relative to the canvas container
      const canvasElement = event.currentTarget as HTMLElement;
      const rect = canvasElement.getBoundingClientRect();

      // Get screen coordinates
      const screenX = event.clientX - rect.left;
      const screenY = event.clientY - rect.top;

      // Convert screen coordinates to canvas coordinates 
      // We need to get the current ReactFlow viewport to do the inverse transform
      // This will be handled by the CommentSystem component which has access to useReactFlow
      const clickPosition = position || {
        x: screenX - 16, // Subtract half of pin width (32px / 2) 
        y: screenY - 16  // Subtract half of pin height (32px / 2)
      };

      console.log('Setting comment click position:', clickPosition);
      console.log('Setting triggerCommentMode to true');
      // Store the click position and trigger comment input
      setCommentClickPosition(clickPosition);
      setTriggerCommentMode(true);
      return;
    }

    // Other canvas click functionality
    console.log('Not in comment mode - normal canvas click at:', event.clientX, event.clientY);
  };

  // Store reference to comment position update handler
  const commentPositionHandlerRef = useRef<((nodeId: string, newPosition: { x: number; y: number }) => void) | null>(null);

  // Comment handlers
  const handleAddComment = (comment: Omit<Comment, 'id' | 'createdAt'>) => {
    const newComment: Comment = {
      ...comment,
      id: `comment-${Date.now()}`,
      createdAt: new Date().toISOString(),
      // Ensure originalPosition is set - if not provided, use the position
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
      position: { x: 0, y: 0 }, // Reply position not used
      originalPosition: { x: 0, y: 0 }, // Reply original position not used
      author: {
        name: "Current User", // You can get this from user context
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

  // Handler for adding comments to specific nodes (like sticky notes)
  const handleAddCommentAtNode = useCallback((nodeId: string) => {
    console.log('handleAddCommentAtNode called with nodeId:', nodeId);

    // Use a function to get the current nodes state to avoid stale closure
    setNodes(currentNodes => {
      const node = currentNodes.find(n => n.id === nodeId);
      if (!node) {
        console.log('Node not found for comment:', nodeId);
        console.log('Available nodes:', currentNodes.map(n => n.id));
        return currentNodes; // Return unchanged nodes
      }

      console.log('Found node:', node);

      // Get the node's position on the canvas
      const nodeElement = document.querySelector(`[data-id="${nodeId}"]`) as HTMLElement;
      if (!nodeElement) {
        console.log('Node element not found in DOM:', nodeId);
        return currentNodes; // Return unchanged nodes
      }

      console.log('Found node element:', nodeElement);

      // Calculate the position relative to the canvas
      const canvasElement = document.querySelector('.react-flow') as HTMLElement;
      if (!canvasElement) {
        console.log('Canvas element not found');
        return currentNodes; // Return unchanged nodes
      }

      const nodeRect = nodeElement.getBoundingClientRect();
      const canvasRect = canvasElement.getBoundingClientRect();

      console.log('Node rect:', nodeRect);
      console.log('Canvas rect:', canvasRect);

      // Position the comment over the sticky note (centered on the node)
      const commentPosition = {
        x: nodeRect.left - canvasRect.left + (nodeRect.width / 2) - 16, // Center horizontally, offset for pin size
        y: nodeRect.top - canvasRect.top + (nodeRect.height / 2) - 16,  // Center vertically, offset for pin size
      };

      console.log('Adding comment at node position:', commentPosition);
      console.log('Setting comment click position and triggering comment mode');

      // Set the comment click position and trigger comment mode
      setCommentClickPosition(commentPosition);
      setTriggerCommentMode(true);

      return currentNodes; // Return unchanged nodes
    });
  }, []); // Remove nodes dependency since we're using setNodes with function

  const handleAddCommentFromTool = () => {
    // Toggle comment mode
    console.log('Comment tool clicked - toggling comment mode. Current isCommentMode:', isCommentMode);
    console.log('Current triggerCommentMode:', triggerCommentMode);

    setIsCommentMode(prev => {
      console.log('Setting isCommentMode from', prev, 'to', !prev);
      return !prev;
    });

    // When exiting comment mode, clear any pending comment state
    if (isCommentMode) {
      console.log('Exiting comment mode - clearing trigger and click position');
      setTriggerCommentMode(false);
      setCommentClickPosition(null);
    } else {
      console.log('Entering comment mode - cursor should change to comment icon');
    }
    // When entering comment mode, just change the cursor - don't place a comment yet
    // Comment will be placed when user clicks on canvas (handled in handleCanvasClick)
  };

  const handleExitCommentMode = () => {
    console.log('Exiting comment mode from other tool selection');
    setIsCommentMode(false);
    setTriggerCommentMode(false);
    setCommentClickPosition(null);
  };

  const handleCommentModeTriggered = () => {
    console.log('Comment mode triggered, resetting trigger flag');
    // Reset the trigger flag after the comment system has processed it
    setTriggerCommentMode(false);
  };

  const handleCommentPlaced = () => {
    console.log('Comment placed, resetting trigger flag');
    // Called when a comment is placed, but keep comment mode active
    // so user can click anywhere to add more comments
    setTriggerCommentMode(false);
    setCommentClickPosition(null);
    // Don't exit comment mode - keep it active for more comments
  };

  // Handler for registering comment system's position change handler
  const handleCommentPositionHandlerRegistration = useCallback((handler: (nodeId: string, newPosition: { x: number; y: number }) => void) => {
    commentPositionHandlerRef.current = handler;
  }, []);

  // Handler for node position changes from CanvasArea
  const handleNodePositionChange = useCallback((nodeId: string, newPosition: { x: number; y: number }) => {
    if (commentPositionHandlerRef.current) {
      commentPositionHandlerRef.current(nodeId, newPosition);
    }
  }, []);



  // const handleAddComment = (nodeId: string, commentText: string) => {
  //   const newComment: any = {
  //     id: `comment-${Date.now()}`,
  //     text: commentText,
  //     author: "User", // You can get this from user context
  //     timestamp: new Date(),
  //     replies: [],
  //   };

  //   setNodes((prevNodes) =>
  //     prevNodes.map((node) =>
  //       node.id === nodeId
  //         ? {
  //             ...node,
  //             data: {
  //               ...node.data,
  //               comments: [...(node.data.comments || []), newComment],
  //               isEditing: false,
  //             },
  //           }
  //         : node
  //     )
  //   );
  // };

  // const handleAddReply = (
  //   nodeId: string,
  //   commentId: string,
  //   replyText: string
  // ) => {
  //   const newReply: any = {
  //     id: `reply-${Date.now()}`,
  //     text: replyText,
  //     author: "User", // You can get this from user context
  //     timestamp: new Date(),
  //   };

  //   setNodes((prevNodes) =>
  //     prevNodes.map((node) => {
  //       if (node.id === nodeId) {
  //         const updatedComments = node.data.comments.map((comment: any) => {
  //           if (comment.id === commentId) {
  //             return {
  //               ...comment,
  //               replies: [...(comment.replies || []), newReply],
  //             };
  //           }
  //           return comment;
  //         });

  //         return {
  //           ...node,
  //           data: {
  //             ...node.data,
  //             comments: updatedComments,
  //           },
  //         };
  //       }
  //       return node;
  //     })
  //   );
  // };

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
        onAddCommentAtNode: handleAddCommentAtNode,
      },
      position: getNextAvailablePosition(),
      draggable: true,
    };

    setNodes((prevNodes) => [...prevNodes, newNote]);
    // Trigger immediate auto-save after adding sticky note
  };

  // Helper function to attach handlers to nodes (used when loading from storage)
  const attachHandlersToNodes = useCallback((nodesToProcess: Node<any>[]) => {
    return nodesToProcess.map(n => {
      if (n.type !== 'stickyNote') return n;
      const data = n.data || {};
      return {
        ...n,
        data: {
          ...data,
          onDelete: data.onDelete || handleDeleteNode,
          onColorChange: data.onColorChange || handleStickyNoteColorChange,
          onContentChange: data.onContentChange || handleStickyNoteContentChange,
          onEditingChange: data.onEditingChange || handleStickyNoteEditingChange,
          onSelectionChange: data.onSelectionChange || handleStickyNoteSelectionChange,
          onCopyNode: data.onCopyNode || handleStickyNoteCopy,
          onCutNode: data.onCutNode || handleStickyNoteCut,
          onPasteAtNode: data.onPasteAtNode || handleStickyNotePasteAtNode,
          onDownloadNode: data.onDownloadNode || handleStickyNoteDownload,
          onAddCommentAtNode: data.onAddCommentAtNode || handleAddCommentAtNode,
        }
      };
    });
  }, [handleDeleteNode, handleStickyNoteColorChange, handleStickyNoteContentChange, handleStickyNoteEditingChange, handleStickyNoteSelectionChange, handleStickyNoteCopy, handleStickyNoteCut, handleStickyNotePasteAtNode, handleStickyNoteDownload, handleAddCommentAtNode]);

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
            onAddComment: () => handleAddCommentAtNode(nodeId),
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
            onAddComment: () => handleAddCommentAtNode(nodeId),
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
              onAddCommentAtNode: handleAddCommentAtNode,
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

  const handleContextMenuPaste = (position: { x: number; y: number }) => {
    if (!clipboardContent || !clipboardContent.nodes) {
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
              onAddCommentAtNode: handleAddCommentAtNode,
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
              onAddComment: () => handleAddCommentAtNode(newNodeId),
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
              onAddComment: () => handleAddCommentAtNode(newNodeId),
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

    const nodeIdsToDelete = selectedNodes.map(node => node.id);

    handleAutoSaveNotification(
      `Deleted ${selectedNodes.length} node${selectedNodes.length > 1 ? 's' : ''}`,
      'success'
    );

    setNodes((prevNodes) => prevNodes.filter((node) => !nodeIdsToDelete.includes(node.id)));
    setEdges((prevEdges) =>
      prevEdges.filter(
        (edge) => !nodeIdsToDelete.includes(edge.source) && !nodeIdsToDelete.includes(edge.target)
      )
    );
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

  return (
    <Box
      className={isCommentMode ? 'comment-mode-cursor' : ''}
      sx={{
        display: "flex",
        height: "100vh",
        flexDirection: "column",
        background: "#F2F2F3"
      }}>
      <CssBaseline />
      <TopBar
        projectName={projectName}
        onProjectNameChange={handleProjectNameChange}
        projectId={projectId || undefined}
      />
      <Box sx={{ display: "flex", flexGrow: 1, position: "relative" }}>
        <BlockLibrary
          open={isLibraryOpen}
          onClose={toggleLibrary}
          onAddNode={handleAddNode}
          onAddMagicalBlock={handleAddMagicalBlock}
          setIsAssistantOpen={setIsAssistantOpen}
        />
        <Assistant open={isAssistantOpen} onClose={toggleAssistant} isLibraryOpen={isLibraryOpen} selectedElement={selectedElement} canvasState={{ nodes, edges }} onAgenticAction={handleAgenticAction} initialPrompt={currentPrompt} projectId={projectId || undefined} />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            marginLeft: isLibraryOpen && isAssistantOpen ? `${395}px` : isLibraryOpen ? `${drawerWidth}px` : isAssistantOpen ? '395px' : 0,
            transition: (theme) =>
              theme.transitions.create("margin", {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
            position: "relative",
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <CanvasArea
            ref={canvasElementRef}
            nodes={nodes}
            edges={edges}
            setNodes={setNodes}
            setEdges={setEdges}
            nodeTypes={nodeTypes}
            onCanvasClick={handleCanvasClick}
            isLiabraryOpen={isLibraryOpen}
            isAssistantOpen={isAssistantOpen}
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
            onContextMenuWrapInSection={handleContextMenuWrapInSection}
            hasClipboard={clipboardContent !== null}
            isCommentMode={isCommentMode}
            onNodePositionChange={handleNodePositionChange}
            commentSystem={
              <CommentSystem
                initialComments={comments}
                onAddComment={handleAddComment}
                onUpdateComment={handleUpdateComment}
                onDeleteComment={handleDeleteComment}
                onAddReply={handleAddReply}
                triggerCommentMode={triggerCommentMode}
                onCommentModeTriggered={handleCommentModeTriggered}
                clickPosition={commentClickPosition}
                onCommentPlaced={handleCommentPlaced}
                isCommentMode={isCommentMode}
                nodes={nodes}
                onNodePositionChange={handleCommentPositionHandlerRegistration}
                currentUser={{
                  name: "Md Tarvez Ansari", // You can get this from user context
                  avatar: undefined,
                }}
              />
            }
          />
          <LeftControls
            togglePropmtBox={toggleAssistant}
            onAddBlockClick={toggleLibrary}
            onAddStickyNote={handleAddStickyNote}
            onAddUploadNode={handleAddUploadNode}
            onAddComment={handleAddCommentFromTool}
            onExitCommentMode={handleExitCommentMode}
            isLibraryOpen={isLibraryOpen}
            isAssistantOpen={isAssistantOpen}
            isCommentMode={isCommentMode}
          />


          <input
            type="file"
            ref={inputRef}
            onChange={handleFileChange}
            multiple
            style={{
              display: "none"
            }}
          />
          {isChatFullScreen && (
            <InputFooter
              model={model}
              onModelChange={handleModelChange}
              onSendMessage={(message, selectedModel) => {
                console.log('Sending message:', message, 'with model:', selectedModel);
                // This will be handled by the Assistant component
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
                setIsChatFullScreen(false)
                setIsVoiceChatOpen(false)
              }}
            >
              <Close />
            </IconButton>
          )}
          {!isChatFullScreen && (
            <BeforeAssistant
              isLiabraryOpen={isLibraryOpen}
              isAssistantOpen={isAssistantOpen}
              selectedElement={selectedElement}
              onPromptSubmit={handlePromptSubmit}
            />
          )}
        </Box>
      </Box>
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

export default BlankCanvasPage;