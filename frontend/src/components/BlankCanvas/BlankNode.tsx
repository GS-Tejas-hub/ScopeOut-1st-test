import React, { useState, useRef } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemText,
  Divider,
  Button,
  TextField,
  Portal,
  Avatar,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LinkIcon from '@mui/icons-material/Link';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import DownloadIcon from '@mui/icons-material/Download';
import CheckIcon from '@mui/icons-material/Check';
import { ArrowForwardRounded, ArrowUpward, BookmarkAddOutlined, DriveFolderUploadOutlined, HubOutlined } from '@mui/icons-material';
import { useUser } from '../../context/UserContext';

interface BlankNodeData {
  id: string;
  title: string;
  blockType: 'canvas' | 'ask' | 'agentic';
  onDelete: (nodeId: string) => void;
  onReplaceWithImageNode?: (nodeId: string, imageData: unknown[], position: { x: number; y: number }) => void;
  onCopyNode?: (nodeData: BlankNodeData, position: { x: number; y: number }) => void;
  onCutNode?: (nodeData: BlankNodeData) => void;
  onPasteNode?: (position: { x: number; y: number }) => void;
  onTitleChange?: (title: string) => void;
  onBlockTypeChange?: (nodeId: string, blockType: 'canvas' | 'ask' | 'agentic') => void;
  onAddComment?: () => void;
  onWrapInSection?: () => void;
  isExpanded?: boolean;
  state?: 'default' | 'hover' | 'clicked' | 'menu-open' | 'uploading' | 'uploaded' | 'ai-generated';
  uploadedFiles?: Array<{ name: string; type: string; id: string }>;
  aiContent?: string;
  clipboardContent?: any;
  isCut?: boolean;
}

const BlankNode: React.FC<NodeProps<any>> = (props) => {
  const { data, id } = props as { data: BlankNodeData; id: string };
  const navigate = useNavigate();
  const { user } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(data.title || 'Untitled');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [nodeState, setNodeState] = useState(data.state || 'default');
  const [aiContent, setAiContent] = useState(data.aiContent || '');
  const [currentBlockType, setCurrentBlockType] = useState(data.blockType || 'canvas');
  const [modeMenuAnchor, setModeMenuAnchor] = useState<null | HTMLElement>(null);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{
    id: string,
    role: 'user' | 'assistant',
    content: string,
    timestamp: Date,
    isImage?: boolean,
    imageName?: string,
    model?: string
  }>>([]);
  const [isInChatMode, setIsInChatMode] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const [isAILoading, setIsAILoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const nodeRef = useRef<HTMLDivElement>(null);

  const handleDelete = () => {
    data.onDelete(id);
  };

  const handleTitleEdit = () => {
    setIsEditing(true);
  };

  const handleTitleSave = () => {
    setIsEditing(false);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    // Position beside the button, similar to ImageNode
    const rect = event.currentTarget.getBoundingClientRect();
    setMenuPosition({ top: rect.top + window.scrollY - 10, left: rect.right + window.scrollX + 14 });
    setIsClicked(true);
    setNodeState('menu-open');
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuPosition(null);
    setIsClicked(false);
    setNodeState('default');
  };

  const handleMouseEnter = () => {
    // Clear any pending timeout
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }

    setIsHovered(true);
    if (nodeState === 'default') {
      setNodeState('hover');
    }
  };

  const handleMouseLeave = (event: React.MouseEvent) => {
    // Check if the mouse is moving to a floating element
    const relatedTarget = event.relatedTarget as HTMLElement;
    const floatingElements = document.querySelectorAll('[data-floating-element="true"]');
    let isMovingToFloatingElement = false;

    floatingElements.forEach(element => {
      if (element.contains(relatedTarget)) {
        isMovingToFloatingElement = true;
      }
    });

    // Only hide hover state if not moving to a floating element
    if (!isMovingToFloatingElement) {
      // Add a small delay to prevent flickering
      const timeout = setTimeout(() => {
        setIsHovered(false);
        if (nodeState === 'hover') {
          setNodeState('default');
        }
      }, 100);
      setHoverTimeout(timeout);
    }
  };

  const handleFloatingElementMouseEnter = () => {
    // Clear any pending timeout
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }

    // Keep hover state active when hovering over floating elements
    setIsHovered(true);
    if (nodeState === 'default') {
      setNodeState('hover');
    }
  };

  const handleFloatingElementMouseLeave = (event: React.MouseEvent) => {
    // Check if moving back to the main node
    const relatedTarget = event.relatedTarget as HTMLElement;
    const isMovingToNode = nodeRef.current?.contains(relatedTarget);

    if (!isMovingToNode) {
      // Add a small delay to prevent flickering
      const timeout = setTimeout(() => {
        setIsHovered(false);
        if (nodeState === 'hover') {
          setNodeState('default');
        }
      }, 100);
      setHoverTimeout(timeout);
    }
  };

  const handleClick = () => {
    if (nodeState === 'default' || nodeState === 'hover') {
      setIsClicked(true);
      setNodeState('clicked');
    }

    setTimeout(() => {
      const handleGlobalClick = (event: MouseEvent) => {
        const target = event.target as Node;
        const isClickInsideNode = nodeRef.current?.contains(target);
        const floatingElements = document.querySelectorAll('[data-floating-element="true"]');
        let isClickOnFloatingElement = false;

        floatingElements.forEach(element => {
          if (element.contains(target)) {
            isClickOnFloatingElement = true;
          }
        });

        if (!isClickInsideNode && !isClickOnFloatingElement) {
          setIsClicked(false);
          if (nodeState === 'clicked' || nodeState === 'hover') {
            setNodeState('default');
          }
          document.removeEventListener('click', handleGlobalClick);
        }
      };

      document.addEventListener('click', handleGlobalClick);
    }, 100);
  };

  const processPickedFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const filesArray = Array.from(files);
    const validFiles = filesArray.filter(
      (file) =>
        file.type.startsWith("image/") ||
        file.type.startsWith("video/") ||
        file.type === "application/pdf" ||
        file.type.includes("document") ||
        file.type === "text/plain"
    );
    if (validFiles.length === 0) {
      alert("Please select valid image, video, or document files.")
      return;
    }
    const imageDataPromises = validFiles.map((file): Promise<{ file: File; url: string; name: string; type: string; }> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          resolve({ file, url: e.target?.result as string, name: file.name, type: file.type });
        };
        reader.readAsDataURL(file);
      });
    });
    try {
      const imageData = await Promise.all(imageDataPromises);
      const currentPosition = { x: (props as any).positionAbsoluteX || 100, y: (props as any).positionAbsoluteY || 100 };
      if (data.onReplaceWithImageNode) {
        data.onReplaceWithImageNode(id, imageData, currentPosition);
      }
    } catch (error) {
      console.error("Error processing files:", error);
      alert("Error processing files. Please try again.");
    }
  };

  const handleReplacePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await processPickedFiles(e.target.files);
    if (replaceInputRef.current) replaceInputRef.current.value = '';
    handleMenuClose();
  };

  const handleFileSelect = (event: React.MouseEvent) => {
    event.stopPropagation();
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.accept = '.png,.jpg,.jpeg,.gif,.webp,application/pdf,.mp4,.mov,.webm,.doc,.docx,.txt,.xls,.xlsx,.csv';
    fileInput.onchange = async (e) => {
      const target = e.target as HTMLInputElement;
      await processPickedFiles(target.files);
    };
    fileInput.click();
  };

  const handleSummarize = () => {
    setNodeState('ai-generated');
    setAiContent('This is a comprehensive Product Requirements Document (PRD) for the Rewards system. The document outlines the key features, user stories, technical requirements, and success metrics for implementing a robust rewards and loyalty program. Key highlights include user engagement strategies, gamification elements, and integration with existing systems.');
  };


  const handleCopyNode = () => {
    if (data.onCopyNode) {
      const currentPosition = {
        x: (props as any).positionAbsoluteX || (props as any).xPos || 100,
        y: (props as any).positionAbsoluteY || (props as any).yPos || 100
      };

      // Create a copy of the current node data
      const nodeDataCopy: BlankNodeData = {
        id: `blank-node-${Date.now()}`,
        title: title,
        blockType: currentBlockType,
        onDelete: data.onDelete,
        onReplaceWithImageNode: data.onReplaceWithImageNode,
        onCopyNode: data.onCopyNode,
        onCutNode: data.onCutNode,
        onPasteNode: data.onPasteNode,
        onBlockTypeChange: data.onBlockTypeChange,
        isExpanded: data.isExpanded,
        state: data.state,
        uploadedFiles: data.uploadedFiles,
        aiContent: data.aiContent,
      };

      data.onCopyNode(nodeDataCopy, currentPosition);
    }
  };

  const handleCutNode = () => {
    if (data.onCutNode) {
      // Create node data for clipboard
      const nodeDataForClipboard: BlankNodeData = {
        id: id,
        title: title,
        blockType: currentBlockType,
        onDelete: data.onDelete,
        onReplaceWithImageNode: data.onReplaceWithImageNode,
        onCopyNode: data.onCopyNode,
        onCutNode: data.onCutNode,
        onPasteNode: data.onPasteNode,
        onBlockTypeChange: data.onBlockTypeChange,
        isExpanded: data.isExpanded,
        state: data.state,
        uploadedFiles: data.uploadedFiles,
        aiContent: data.aiContent,
        isCut: true,
      };

      data.onCutNode(nodeDataForClipboard);
    }
  };

  const handleEyeButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(!isVisible);
  };

  const handlePasteNode = () => {
    if (data.onPasteNode && data.clipboardContent) {
      const currentPosition = {
        x: (props as any).positionAbsoluteX || (props as any).xPos || 100,
        y: (props as any).positionAbsoluteY || (props as any).yPos || 100
      };
      data.onPasteNode(currentPosition);
    }
  };

  const triggerCanvasAction = (action: 'copy' | 'cut' | 'paste' | 'delete' | 'addComment' | 'wrapInSection') => {
    try { window.dispatchEvent(new CustomEvent(`canvas${action[0].toUpperCase()}${action.slice(1)}`)); } catch { }
  };

  const handleBlockTypeChange = (newBlockType: 'canvas' | 'ask' | 'agentic') => {
    setCurrentBlockType(newBlockType);
    if (data.onBlockTypeChange) {
      data.onBlockTypeChange(id, newBlockType);
    }
  };

  const handleModeMenuOpen = (event: React.MouseEvent<SVGSVGElement>) => {
    event.stopPropagation();
    setModeMenuAnchor(event.currentTarget as any);
  };

  const handleModeMenuClose = () => {
    setModeMenuAnchor(null);
  };

  const handleModeSelect = (mode: 'canvas' | 'ask' | 'agentic') => {
    handleBlockTypeChange(mode);
    handleModeMenuClose();
  };

  const handleArrowClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    const nodeName = encodeURIComponent(title || 'Problem Statement');

    // Get current URL search params to extract projectId
    const currentSearchParams = new URLSearchParams(window.location.search);
    const projectId = currentSearchParams.get('projectId') || '';

    // Get the actual project name from localStorage or use a default
    const actualCanvasName = projectId ? localStorage.getItem(`canvas-name-${projectId}`) : null;
    const canvasName = encodeURIComponent(actualCanvasName || 'Untitled');

    // Construct proper URL with all parameters
    const internalCanvasUrl = `/internal-canvas?projectId=${projectId}&nodeId=${id}&nodeName=${nodeName}&canvasName=${canvasName}`;

    console.log('Navigating to internal canvas:', internalCanvasUrl);
    console.log('Node ID:', id);
    console.log('Project ID:', projectId);
    console.log('Node Name:', title);
    console.log('Canvas Name:', actualCanvasName);

    navigate(internalCanvasUrl);
  };

  const handleSendMessage = async () => {
    if (currentQuery.trim() && !isAILoading) {
      const userMessage = {
        id: `user-${Date.now()}`,
        role: 'user' as const,
        content: currentQuery.trim(),
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, userMessage]);
      setCurrentQuery('');
      setIsInChatMode(true);
      setIsAILoading(true);

      try {
        // For now, simulate AI response since we don't have the actual AI service
        // In a real implementation, you would call the AI service here
        const aiResponse = {
          content: `I understand you're asking: "${currentQuery.trim()}". This is a simulated response from the AI assistant. In a real implementation, this would connect to your AI service.`,
          model: 'GPT-4'
        };

        const aiMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant' as const,
          content: aiResponse.content,
          timestamp: new Date(),
          model: aiResponse.model
        };

        setChatMessages(prev => [...prev, aiMessage]);
        setRetryCount(0); // Reset retry count on success
      } catch (error: any) {
        console.error('AI Error:', error);

        let errorContent = 'I apologize, but I encountered an error while processing your request. Please try again.';

        // Provide specific error messages for common issues
        if (error.message?.includes('quota') || error.message?.includes('insufficient_quota')) {
          errorContent = '⚠️ API quota exceeded. Please check your OpenAI billing or try again later. You can also set up Claude or Gemini API keys as alternatives.';
        } else if (error.message?.includes('rate limit') || error.message?.includes('429')) {
          if (retryCount < 2) {
            errorContent = `⏱️ Rate limit reached. Retrying in ${Math.pow(2, retryCount)} seconds...`;
            setRetryCount((prev: number) => prev + 1);
            setTimeout(() => {
              handleSendMessage();
            }, Math.pow(2, retryCount) * 1000);
            return;
          } else {
            errorContent = '⏱️ Rate limit reached. Please wait a moment and try again.';
          }
        } else if (error.message?.includes('API key')) {
          errorContent = '🔑 API key issue. Please check your environment variables and ensure your API keys are properly configured.';
        } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
          errorContent = '🌐 Network error. Please check your internet connection and try again.';
        }

        const errorMessage = {
          id: `ai-error-${Date.now()}`,
          role: 'assistant' as const,
          content: errorContent,
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, errorMessage]);
      } finally {
        setIsAILoading(false);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when new messages are added
  React.useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Add keyboard event listener for copy/cut/paste shortcuts
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isClicked) {
        if ((event.metaKey || event.ctrlKey) && event.key === 'c') {
          event.preventDefault();
          handleCopyNode();
        } else if ((event.metaKey || event.ctrlKey) && event.key === 'x') {
          event.preventDefault();
          handleCutNode();
        } else if ((event.metaKey || event.ctrlKey) && event.key === 'v') {
          event.preventDefault();
          handlePasteNode();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isClicked]);

  // Load thumbnail on mount
  React.useEffect(() => {
    const savedThumbnail = localStorage.getItem(`canvas-thumbnail-${id}`);
    if (savedThumbnail) {
      setThumbnail(savedThumbnail);
    }
  }, [id]);

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }
    };
  }, [hoverTimeout]);

  // Click outside handler to close custom menu (mirror ImageNode)
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (anchorEl && !(event.target as Element).closest('[data-context-menu="true"]') &&
        !(event.target as Element).closest('button')) {
        handleMenuClose();
      }
    };
    if (anchorEl) {
      document.addEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [anchorEl]);

  const menuItems = [
    { text: 'Copy', shortcut: 'cmd+c', icon: <ContentCopyIcon /> },
    { text: 'Cut', shortcut: 'cmd+x', icon: <ContentCopyIcon /> },
    { text: 'Paste', shortcut: 'cmd+v', icon: <ContentCopyIcon /> },
    { text: 'Copy link to node', shortcut: '', icon: <LinkIcon /> },
    { text: 'Delete', shortcut: 'backspace', icon: <CloseIcon /> },
    { text: 'Replace', shortcut: '', icon: <CloseIcon /> },
    { text: 'Add comment', shortcut: '', icon: <AddIcon /> },
    { text: 'Wrap in a section', shortcut: '', icon: <AddIcon /> },
    { text: 'Save as template', shortcut: '', icon: <ContentCopyIcon /> },
    { text: 'Reset Node', shortcut: '', icon: <DownloadIcon /> },
  ];

  const modeOptions = [
    {
      value: 'canvas' as const,
      label: 'Canvas',
      description: 'Create and organize content'
    },
    {
      value: 'ask' as const,
      label: 'Ask',
      description: 'Ask questions and get answers'
    },
    {
      value: 'agentic' as const,
      label: 'Agent',
      description: 'AI-powered automation'
    },
  ];

  const handleMenuAction = (label: string) => {
    switch (label) {
      case 'Copy':
        triggerCanvasAction('copy');
        break;
      case 'Cut':
        triggerCanvasAction('cut');
        break;
      case 'Paste':
        triggerCanvasAction('paste');
        break;
      case 'Copy link to node': {
        try {
          const u = new URL(window.location.href);
          u.hash = id;
          navigator.clipboard?.writeText(u.toString());
        } catch { }
        break;
      }
      case 'Delete':
        handleDelete();
        break;
      case 'Replace':
        if (replaceInputRef.current) replaceInputRef.current.click();
        return; // close after file selection
      case 'Add comment':
        console.log('Add comment clicked for BlankNode:', id);
        if (data.onAddComment) {
          console.log('Calling data.onAddComment for BlankNode:', id);
          data.onAddComment();
        } else {
          console.log('No onAddComment prop, triggering canvas action');
          triggerCanvasAction('addComment');
        }
        break;
      case 'Wrap in a section':
        if (data.onWrapInSection) {
          data.onWrapInSection();
        } else {
          triggerCanvasAction('wrapInSection');
        }
        break;
      case 'Save as template':
        // optional hook can be added later
        break;
      case 'Reset Node':
        // optional reset behavior
        break;
    }
    handleMenuClose();
  };

  const renderContent = () => {
    // For canvas type, always show the canvas interface
    if (currentBlockType === 'canvas') {
      // Show thumbnail if it exists
      if (thumbnail) {
        return (
          <Box sx={{ p: 2 }}>
            <Box
              component="img"
              src={thumbnail}
              alt="Canvas thumbnail"
              sx={{
                width: '100%',
                height: 'auto',
                borderRadius: '8px',
                border: '1px solid #e0e0e0',
                objectFit: 'cover',
                maxHeight: '200px'
              }}
            />
            {/* Canvas controls at bottom */}
            <Box sx={{
              borderTop: "1px solid #eee",
              ml: -2,
              mr: -2,
              mt: 2,
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1,
                pb: 0,
              }}>
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}>
                  <AddIcon sx={{ fontSize: 16 }} />
                  <Box onClick={(e: React.MouseEvent<HTMLDivElement>) => handleModeMenuOpen(e as any)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <Typography variant="body2" sx={{ color: '#000', fontWeight: 500 }}>Canvas</Typography>
                    <KeyboardArrowDownIcon
                      sx={{ fontSize: 16, cursor: 'pointer' }}
                    />
                  </Box>
                </Box>
                <IconButton
                  size="small"
                  onClick={handleArrowClick}
                  sx={{
                    mt: 0.5,
                    backgroundColor: '#f5f5f5',
                    width: 28,
                    height: 28,
                    '&:hover': {
                      backgroundColor: '#f0f0f0',
                    },
                  }}
                >
                  <ArrowForwardRounded sx={{ fontSize: 22, color: '#000' }} />
                </IconButton>
              </Box>
            </Box>
          </Box>
        );
      }

      // Default canvas content when no thumbnail
      return (
        <Box sx={{ p: 2 }}>
          {/* Common content options for all block types */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Button
              variant="text"
              startIcon={<DriveFolderUploadOutlined />}
              onClick={handleFileSelect}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                color: '#000',
                '&:hover': { backgroundColor: '#f8f9fa' }
              }}
            >
              Upload files
            </Button>
            <Button
              variant="text"
              startIcon={<LinkIcon />}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                color: '#000',
                '&:hover': { backgroundColor: '#f8f9fa' }
              }}
            >
              Link
            </Button>
            <Button
              variant="text"
              startIcon={<HubOutlined />}
              sx={{
                justifyContent: 'flex-start',
                textTransform: 'none',
                color: '#000',
                '&:hover': { backgroundColor: '#f8f9fa' }
              }}
            >
              Connect external tools
            </Button>
          </Box>
          {/* Canvas controls at bottom */}
          <Box sx={{
            borderTop: "1px solid #eee",
            ml: -2,
            mr: -2,
            mt: 2,
          }}>
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 1,
              pb: 0,
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}>
                <AddIcon sx={{ fontSize: 16 }} />
                <Box onClick={(e: React.MouseEvent<HTMLDivElement>) => handleModeMenuOpen(e as any)} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <Typography variant="body2" sx={{ color: '#000', fontWeight: 500 }}>Canvas</Typography>
                  <KeyboardArrowDownIcon
                    sx={{ fontSize: 16, cursor: 'pointer' }}
                  />
                </Box>
              </Box>
              <IconButton
                size="small"
                onClick={handleArrowClick}
                sx={{
                  mt: 0.5,
                  backgroundColor: '#f5f5f5',
                  width: 28,
                  height: 28,
                  '&:hover': {
                    backgroundColor: '#f0f0f0',
                  },
                }}
              >
                <ArrowForwardRounded sx={{ fontSize: 22, color: '#000' }} />
              </IconButton>
            </Box>
          </Box>
        </Box>
      );
    }

    // For other block types (ask, agentic)
    switch (nodeState) {
      case 'ai-generated':
        return (
          <Box sx={{ p: 2 }}>
            <Typography variant="body2" sx={{
              lineHeight: 1.6,
              color: '#333',
              whiteSpace: 'pre-line'
            }}>
              {aiContent}
            </Typography>
          </Box>
        );

      case 'clicked':
      default:
        // Show chat interface if in ask mode and chat is active
        if ((currentBlockType === 'ask' || currentBlockType === 'agentic') && isInChatMode) {
          return (
            <Box
              ref={chatScrollRef}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                maxHeight: '500px',
                height: '100%',
                overflowY: 'auto',
                overflowX: 'hidden',
                p: 2,
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '3px',
                  '&:hover': {
                    background: '#a8a8a8',
                  },
                },
              }}
            >
              {chatMessages.length === 0 ? (
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: '#666',
                  textAlign: 'center'
                }}>
                  <Typography variant="body2">
                    I'm ready to help! What would you like to know?
                  </Typography>
                </Box>
              ) : (
                <>
                  {chatMessages.map((message) => (
                    <Box
                      key={message.id}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.5,
                      }}
                    >
                      {message.role === 'user' ? (
                        message.isImage ? (
                          <Box sx={{
                            backgroundColor: '#f5f5f5',
                            borderRadius: '12px',
                            border: '1px solid #e0e0e0',
                            p: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1,
                            maxWidth: '100%',
                          }}>
                            <img
                              src={message.content}
                              alt={message.imageName || 'Uploaded image'}
                              style={{
                                maxWidth: '200px',
                                maxHeight: '150px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #e0e0e0'
                              }}
                            />
                          </Box>
                        ) : (
                          <Box sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1,
                            backgroundColor: '#f5f5f5',
                            borderRadius: '12px',
                            border: '1px solid #e0e0e0',
                            p: 1,

                          }}>
                            <Avatar
                              src={user?.avatar}
                              sx={{
                                width: 32,
                                height: 32,
                                backgroundColor: '#4cd2c7',
                                fontSize: '14px',
                                fontWeight: 'bold',
                                color: '#fff',
                                border: '1px solid #4cd2c7'
                              }}
                            >
                              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                            </Avatar>
                            <Box sx={{
                              maxWidth: '80%',
                              wordWrap: 'break-word',
                              overflowWrap: 'break-word',
                            }}>
                              <Typography variant="body2" sx={{ color: '#000', lineHeight: 1.4, wordBreak: 'break-word' }}>
                                {message.content}
                              </Typography>
                            </Box>
                          </Box>
                        )
                      ) : (
                        <Box
                          sx={{
                            backgroundColor: '#f5f5f5',
                            borderRadius: '12px',
                            border: '1px solid #e0e0e0',
                            p: 1,
                            alignSelf: 'flex-end',
                          }}>
                          <Typography variant="body2" sx={{ color: '#000', mb: message.model ? 0.5 : 0 }}>
                            {message.content}
                          </Typography>
                          {message.model && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                              <Typography variant="caption" sx={{
                                color: '#666',
                                fontSize: '10px',
                                fontStyle: 'italic'
                              }}>
                                Powered by {message.model}
                              </Typography>
                              {message.model === 'GPT-4' && <span style={{ fontSize: '10px' }}>🤖</span>}
                              {message.model === 'Claude 3' && <span style={{ fontSize: '10px' }}>🧠</span>}
                              {message.model === 'Gemini 1.5' && <span style={{ fontSize: '10px' }}>✨</span>}
                            </Box>
                          )}
                        </Box>
                      )}
                    </Box>
                  ))}
                  {/* Loading indicator */}
                  {isAILoading && (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'flex-start',
                        mb: 1,
                      }}
                    >
                      <Box
                        sx={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: '12px',
                          border: '1px solid #e0e0e0',
                          p: 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                        }}
                      >
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            border: '2px solid #666',
                            borderTop: '2px solid transparent',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite',
                            '@keyframes spin': {
                              '0%': { transform: 'rotate(0deg)' },
                              '100%': { transform: 'rotate(360deg)' },
                            },
                          }}
                        />
                        <Typography variant="body2" sx={{ color: '#666', fontSize: '12px' }}>
                          AI is thinking...
                        </Typography>
                      </Box>
                    </Box>
                  )}
                </>
              )}
            </Box>
          );
        }

        return (
          <Box sx={{ p: 2 }}>
            {/* Common content options for all block types */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Button
                variant="text"
                startIcon={<DriveFolderUploadOutlined />}
                onClick={handleFileSelect}
                sx={{
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  color: '#000',
                  '&:hover': { backgroundColor: '#f8f9fa' }
                }}
              >
                Upload files
              </Button>
              <Button
                variant="text"
                startIcon={<LinkIcon />}
                sx={{
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  color: '#000',
                  '&:hover': { backgroundColor: '#f8f9fa' }
                }}
              >
                Link
              </Button>
              <Button
                variant="text"
                startIcon={<HubOutlined />}
                sx={{
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  color: '#000',
                  '&:hover': { backgroundColor: '#f8f9fa' }
                }}
              >
                Connect external tools
              </Button>
            </Box>

            {/* Block type specific bottom section */}
            <Box sx={{
              borderTop: "1px solid #eee",
              ml: -2,
              mr: -2,
              mt: 4,
            }}>
              {(currentBlockType === 'ask' || currentBlockType === 'agentic') && (
                <Box sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  width: '100%',
                  p: 1,
                }}>
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    mb: 1,
                  }}>
                    <AddIcon sx={{ fontSize: 16, color: '#666' }} />
                    <Box
                      onClick={(e) => handleModeMenuOpen(e as any)}
                      sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
                    >
                      <Typography variant="body2" sx={{ color: '#000', fontWeight: 500 }}>
                        {currentBlockType === 'ask' ? 'Ask' : 'Agent'}
                      </Typography>
                      <KeyboardArrowDownIcon
                        sx={{ fontSize: 16, cursor: 'pointer', color: '#666' }}

                      />
                    </Box>
                  </Box>
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}>
                    <TextField
                      value={currentQuery}
                      onChange={(e) => setCurrentQuery(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Enter or ask your query..."
                      variant="outlined"
                      size="small"
                      multiline
                      maxRows={2}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          p: 0,
                          borderRadius: '20px',
                          '& fieldset': {
                            border: 'none',
                          },
                          '&:hover fieldset': {
                            border: 'none',
                          },
                          '&.Mui-focused fieldset': {
                            border: 'none',
                          },
                        },
                        '& .MuiInputBase-input': {
                          padding: '0px',
                          fontSize: '14px',
                          color: '#666',
                          '&::placeholder': {
                            color: '#999',
                            opacity: 1,
                          },
                        },
                      }}
                    />
                    <IconButton
                      onClick={handleSendMessage}
                      disabled={!currentQuery.trim()}
                      size="small"
                      sx={{
                        backgroundColor: '#000',
                        color: '#fff',
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        '&:hover': {
                          backgroundColor: '#333',
                        },
                        '&:disabled': {
                          backgroundColor: '#ccc',
                        },
                      }}
                    >
                      <ArrowUpward sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        );
    }
  };

  return (
    <Box
      ref={nodeRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      sx={{
        width: 250,
        minHeight: 250,
        backgroundColor: 'rgba(255, 255, 255, 1)',
        borderRadius: '16px',
        border: 'none',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        overflow: 'visible',
        position: 'relative',
        cursor: 'pointer',
        opacity: data.isCut ? 0.7 : 1,
      }}
    >
      {/* Floating Action Icons - Visible on hover/click */}
      {(isHovered || isClicked) && (
        <Box
          data-floating-element="true"
          onMouseEnter={handleFloatingElementMouseEnter}
          onMouseLeave={handleFloatingElementMouseLeave}
          sx={{
            position: 'absolute',
            top: -40,
            right: 0,
            display: 'flex',
            gap: 1.5,
            zIndex: 1000,
            borderRadius: '20px',
            padding: '2px',
          }}
        >
          <IconButton
            size="small"
            onClick={handleEyeButtonClick}
            sx={{
              backgroundColor: '#D9D9D9',
              width: 24,
              height: 24,
              '&:hover': { backgroundColor: '#D9D9D9' }
            }}>
            {isVisible ? (
              <VisibilityIcon sx={{ fontSize: 12 }} />
            ) : (
              <VisibilityOffIcon sx={{ fontSize: 12 }} />
            )}
          </IconButton>
          <IconButton
            size="small"
            onClick={handleCopyNode}
            sx={{
              backgroundColor: '#D9D9D9',
              width: 24,
              height: 24,
              '&:hover': { backgroundColor: '#D9D9D9' }
            }}
          >
            <ContentCopyIcon sx={{ fontSize: 12 }} />
          </IconButton>
          <IconButton size="small" onClick={handleDelete} sx={{
            backgroundColor: '#D9D9D9',
            width: 24,
            height: 24,
            '&:hover': { backgroundColor: '#D9D9D9' }
          }}>
            <CloseIcon sx={{ fontSize: 12 }} />
          </IconButton>
        </Box>
      )}


      {/* Left Handle - Target (receives connections) */}
      <Handle
        type="target"
        position={Position.Left}
        id={`${id}-left-target`}
        style={{
          background: '#2B776E',
          left: -8,
          top: '50%',
          width: 16,
          height: 16,
          border: '3px solid #fff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          opacity: (isHovered || isClicked) ? 1 : 0.8,
          transform: 'translateY(-50%)',
          zIndex: 1000,
          cursor: 'crosshair',
        }}
      />

      {/* Right Handle - Source (initiates connections) */}
      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-right-source`}
        style={{
          background: '#2B776E',
          right: -8,
          top: '50%',
          width: 16,
          height: 16,
          border: '3px solid #fff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          opacity: (isHovered || isClicked) ? 1 : 0.8,
          transform: 'translateY(-50%)',
          zIndex: 1000,
          cursor: 'crosshair',
        }}
      />

      {/* Menu Button - Visible when clicked */}
      {isClicked && (
        <Box
          data-floating-element="true"
          onMouseEnter={handleFloatingElementMouseEnter}
          onMouseLeave={handleFloatingElementMouseLeave}
          sx={{
            position: 'absolute',
            top: -110,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000
          }}
        >
          {(nodeState === 'uploading' || nodeState === 'uploaded' || nodeState === 'ai-generated') ? (
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1,
              backgroundColor: '#fff',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              borderRadius: 1,
              border: '1px solid #e0e0e0',
              '&:hover': { backgroundColor: '#f8f9fa' }
            }}>
              {nodeState === 'uploaded' && (
                <Button
                  size="small"
                  onClick={handleSummarize}
                  sx={{ textTransform: 'none', fontSize: '0.75rem', color: '#666' }}
                >
                  Summarize
                </Button>
              )}
              <Divider orientation="vertical" flexItem />
              <IconButton sx={{
                width: 36,
                height: 30,
              }}>
                <DownloadIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton sx={{
                width: 36,
                height: 30,
              }}>
                <BookmarkAddOutlined sx={{ fontSize: 16 }} />
              </IconButton>
              <Divider orientation="vertical" flexItem />
              <IconButton sx={{
                width: 36,
                height: 30,
              }} onClick={handleMenuOpen}>
                <MoreVertIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          ) : <IconButton
            onClick={handleMenuOpen}
            sx={{
              backgroundColor: '#fff',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              width: 36,
              height: 36,
              borderRadius: 1,
              border: '1px solid #e0e0e0',
              '&:hover': { backgroundColor: '#f8f9fa' }
            }}
          >
            <MoreVertIcon sx={{ fontSize: 20 }} />
          </IconButton>}
        </Box>
      )}

      {/* Header */}
      <Box sx={{
        padding: "12px",
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pb: 0,
      }}>
        <Box sx={{ width: "100%", background: "#EDEFF0", borderRadius: "8px", p: 1 }}>
          {isEditing ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <input
                ref={(input) => {
                  if (input && isEditing) {
                    input.focus();
                    // Force selection on next tick to ensure it works consistently
                    setTimeout(() => {
                      if (!input.dataset.focused) {
                        input.select();
                        input.dataset.focused = 'true';
                      }
                    }, 0);
                  }
                }}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (data.onTitleChange) {
                    data.onTitleChange(e.target.value);
                  }
                }}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 400,
                  fontSize: '12px',
                  background: "#EDEFF0",
                  width: '100%'
                }}
                onClick={(e) => {
                  const input = e.currentTarget;
                  if (input.dataset.focused) {
                    input.setSelectionRange(input.value.length, input.value.length);
                  }
                }}
                onBlur={(e) => {
                  e.target.dataset.focused = '';
                  handleTitleSave();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleTitleSave();
                  }
                }}
              />
            </Box>
          ) : (
            <Typography
              variant="body2"
              onClick={handleTitleEdit}
              sx={{
                fontFamily: "Inter, sans-serif",
                fontWeight: 400,
                fontSize: '12px',
                color: '#9DA1A4',
                cursor: 'pointer',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                fontStyle: 'italic',
                whiteSpace: 'nowrap',
                '&:hover': { cursor: 'pointer' }
              }}
            >
              {title}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Content */}
      <Box sx={{ position: 'relative' }}>
        <Box sx={{
          opacity: isVisible ? 1 : 0,
          backgroundColor: isVisible ? 'transparent' : '#C7CACD',
          padding: isInChatMode ? "12px" : "0px",
          display: "flex",
          flexDirection: "column",
          height: 'auto',
          overflowY: (currentBlockType === 'ask' || currentBlockType === 'agentic') ? 'visible' : 'auto',
          overflowX: 'hidden',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#c1c1c1',
            borderRadius: '3px',
            '&:hover': {
              background: '#a8a8a8',
            },
          },
          pt: 1
        }}>
          {renderContent()}
        </Box>
        {!isVisible && (
          <Box
            sx={{
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2
            }}
          >
            <VisibilityOffIcon sx={{ fontSize: 48, color: '#D2D5D9' }} />
          </Box>
        )}
      </Box>



      {/* Mode Selection Dropdown */}
      <Menu
        anchorEl={modeMenuAnchor}
        open={Boolean(modeMenuAnchor)}
        onClose={handleModeMenuClose}
        PaperProps={{
          sx: {
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            minWidth: 200,
            backgroundColor: '#fff',
            color: '#333',
            border: '1px solid #e0e0e0',
          }
        }}
      >
        <Box sx={{ p: 1 }}>
          {modeOptions.map((option) => (
            <MenuItem
              key={option.value}
              onClick={() => handleModeSelect(option.value)}
              sx={{
                borderRadius: '6px',
                mb: 0.5,
                backgroundColor: currentBlockType === option.value ? '#f0f0f0' : 'transparent',
                '&:hover': {
                  backgroundColor: currentBlockType === option.value ? '#f0f0f0' : '#f8f9fa',
                },
                color: '#333',
              }}
            >
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" sx={{ color: '#333', fontWeight: currentBlockType === option.value ? 600 : 400 }}>
                      {option.label}
                    </Typography>
                    {currentBlockType === option.value && (
                      <CheckIcon sx={{ fontSize: 16, color: '#4CAF50' }} />
                    )}
                  </Box>
                }
                secondary={
                  <Typography variant="caption" sx={{ color: '#666', fontSize: '11px' }}>
                    {option.description}
                  </Typography>
                }
              />
            </MenuItem>
          ))}
        </Box>
      </Menu>

      <Portal>
        {Boolean(anchorEl) && menuPosition && (
          <Box
            data-context-menu="true"
            sx={{
              position: 'fixed',
              top: menuPosition.top,
              left: menuPosition.left,
              zIndex: 9999,
              backgroundColor: '#fff',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              minWidth: 200,
              overflow: 'hidden'
            }}
          >
            {menuItems.map((item, index) => (
              <React.Fragment key={item.text}>
                <Box
                  onClick={() => handleMenuAction(item.text)}
                  sx={{
                    py: 1.5,
                    px: 2,
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: '#f5f5f5'
                    },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    minHeight: 40,
                    borderTop: item.text === 'Add comment' || item.text === 'Reset Node' ? '1px solid #e0e0e0' : 'none',
                    borderBottom: item.text === 'Add comment' ? '1px solid #e0e0e0' : 'none',
                  }}
                >
                  <Typography variant="body2" sx={{ fontSize: '14px' }}>
                    {item.text}
                  </Typography>
                  {item.shortcut && (
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      {item.shortcut}
                    </Typography>
                  )}
                </Box>
                {index === 4 && (
                  <Box sx={{ height: 1, backgroundColor: '#e0e0e0', mx: 1 }} />
                )}
              </React.Fragment>
            ))}
          </Box>
        )}
      </Portal>

      <input
        ref={replaceInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.gif,.webp,application/pdf,.mp4,.mov,.webm,.doc,.docx,.txt"
        style={{ display: 'none' }}
        onChange={handleReplacePick}
      />
    </Box>
  );
};

export default BlankNode;
