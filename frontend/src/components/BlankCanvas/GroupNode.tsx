import React, { useState, useRef } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
    Box,
    Typography,
    IconButton,
    Button,
    Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import GroupRemove from '@mui/icons-material/GroupRemove';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';

interface GroupNodeData {
    id: string;
    title: string;
    children: any[];
    onDelete: (id: string) => void;
    onUngroup: (id: string) => void;
    onRename: (id: string, newTitle: string) => void;
    isExpanded?: boolean;
    isSection?: boolean;
}

const GroupNode: React.FC<NodeProps> = ({ data, selected, id }) => {
    const groupData = data as unknown as GroupNodeData;
    const [isExpanded, setIsExpanded] = useState(groupData?.isExpanded ?? true);
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(groupData?.title || '');
    const [isHovered, setIsHovered] = useState(false);
    const [isClicked, setIsClicked] = useState(false);
    const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);

    const nodeRef = useRef<HTMLDivElement>(null);

    const handleTitleSubmit = () => {
        if (editTitle.trim() && editTitle !== groupData?.title) {
            groupData?.onRename(groupData.id, editTitle.trim());
        }
        setIsEditing(false);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleTitleSubmit();
        } else if (e.key === 'Escape') {
            setEditTitle(groupData?.title || '');
            setIsEditing(false);
        }
    };

    const handleDelete = () => {
        groupData?.onDelete(id);
    };

    const handleUngroup = () => {
        groupData?.onUngroup(groupData?.id || '');
    };

    const handleMouseEnter = () => {
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
            setHoverTimeout(null);
        }
        setIsHovered(true);
    };

    const handleMouseLeave = (event: React.MouseEvent) => {
        const relatedTarget = event.relatedTarget as HTMLElement;
        const floatingElements = document.querySelectorAll('[data-floating-element="true"]');
        let isMovingToFloatingElement = false;

        floatingElements.forEach(element => {
            if (element.contains(relatedTarget)) {
                isMovingToFloatingElement = true;
            }
        });

        if (!isMovingToFloatingElement) {
            const timeout = setTimeout(() => {
                setIsHovered(false);
            }, 100);
            setHoverTimeout(timeout);
        }
    };

    const handleFloatingElementMouseEnter = () => {
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
            setHoverTimeout(null);
        }
        setIsHovered(true);
    };

    const handleFloatingElementMouseLeave = (event: React.MouseEvent) => {
        const relatedTarget = event.relatedTarget as HTMLElement;
        const isMovingToNode = nodeRef.current?.contains(relatedTarget);

        if (!isMovingToNode) {
            const timeout = setTimeout(() => {
                setIsHovered(false);
            }, 100);
            setHoverTimeout(timeout);
        }
    };

    const handleClick = () => {
        setIsClicked(!isClicked);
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
                backgroundColor: '#fff',
                borderRadius: '12px',
                border: selected ? '2px solid #5DCCBF' : '1px solid #e0e0e0',
                boxShadow: selected
                    ? '0 4px 12px rgba(93, 204, 191, 0.3)'
                    : '0 2px 8px rgba(0, 0, 0, 0.1)',
                overflow: 'visible',
                position: 'relative',
                cursor: 'pointer',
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
                        gap: 0.5,
                        zIndex: 1000,
                        borderRadius: '20px',
                        padding: '2px',
                        border: '1px solid #e0e0e0'
                    }}
                >
                    <IconButton size="small" sx={{
                        backgroundColor: '#f8f9fa',
                        width: 28,
                        height: 28,
                        '&:hover': { backgroundColor: '#e9ecef' }
                    }}>
                        <VisibilityIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                    <IconButton size="small" onClick={handleUngroup} sx={{
                        backgroundColor: '#f8f9fa',
                        width: 28,
                        height: 28,
                        '&:hover': { backgroundColor: '#e9ecef' }
                    }}>
                        <GroupRemove sx={{ fontSize: 16 }} />
                    </IconButton>
                    <IconButton size="small" onClick={handleDelete} sx={{
                        backgroundColor: '#f8f9fa',
                        width: 28,
                        height: 28,
                        '&:hover': { backgroundColor: '#e9ecef' }
                    }}>
                        <CloseIcon sx={{ fontSize: 16 }} />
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
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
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
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                    opacity: (isHovered || isClicked) ? 1 : 0.8,
                    transform: 'translateY(-50%)',
                    zIndex: 1000,
                    cursor: 'crosshair',
                }}
            />

            {/* Header */}
            <Box sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                pb: 0,
            }}>
                <Box sx={{ display: 'flex', justifyContent: "space-between", alignItems: 'center', gap: 1, flex: 1, background: "#EDEFF0", borderRadius: "4px", p: 1 }}>
                    {isEditing ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <input
                                value={editTitle}
                                onChange={(e) => {
                                    setEditTitle(e.target.value);
                                    if (groupData?.onRename) {
                                        groupData.onRename(groupData.id, e.target.value);
                                    }
                                }}
                                onBlur={handleTitleSubmit}
                                onKeyDown={handleKeyPress}
                                autoFocus
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    background: 'transparent',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    color: '#000',
                                    width: '100%',
                                }}
                            />
                        </Box>
                    ) : (
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: 500,
                                color: '#000',
                                cursor: 'pointer',
                                fontSize: '14px',
                                '&:hover': { color: '#5DCCBF' },
                            }}
                            onDoubleClick={() => setIsEditing(true)}
                        >
                            {groupData?.title || 'Untitled'}
                        </Typography>
                    )}
                    <IconButton
                        size="small"
                        onClick={() => setIsExpanded(!isExpanded)}
                        sx={{ p: 0.5 }}
                    >
                        {isExpanded ? <ExpandLess sx={{ fontSize: 16 }} /> : <ExpandMore sx={{ fontSize: 16 }} />}
                    </IconButton>
                </Box>
            </Box>

            {/* Content */}
            {isExpanded && (
                <Box sx={{ p: 2 }}>
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
                        gap: 1,
                        maxHeight: '200px',
                        overflowY: 'auto'
                    }}>
                        {groupData?.children?.map((child: any, index: number) => (
                            <Box
                                key={index}
                                sx={{
                                    minHeight: '60px',
                                    backgroundColor: child.type === 'stickyNote' ? (child.data?.color || '#FBBF24') :
                                        child.type === 'cardNode' ? '#d1ecf1' :
                                            child.type === 'imageNode' ? '#f8d7da' : '#e2e3e5',
                                    borderRadius: '8px',
                                    border: '1px solid #dee2e6',
                                    p: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                    transition: 'all 0.2s ease-in-out',
                                    cursor: 'pointer',
                                    '&:hover': {
                                        transform: 'translateY(-2px) scale(1.02)',
                                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                        zIndex: 10,
                                        position: 'relative'
                                    }
                                }}
                            >
                                {/* Mini sticky note header */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                    <Box
                                        sx={{
                                            width: 4,
                                            height: 4,
                                            borderRadius: '50%',
                                            backgroundColor: child.type === 'stickyNote' ? '#FBBF24' :
                                                child.type === 'cardNode' ? '#17a2b8' :
                                                    child.type === 'imageNode' ? '#dc3545' : '#6c757d',
                                        }}
                                    />
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            fontSize: '8px',
                                            color: '#666',
                                            fontWeight: 600,
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}
                                    >
                                        {child.type === 'stickyNote' ? 'Note' :
                                            child.type === 'cardNode' ? 'Card' :
                                                child.type === 'imageNode' ? 'Image' : 'Node'}
                                    </Typography>
                                </Box>

                                {/* Content */}
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontSize: '10px',
                                        color: '#333',
                                        fontWeight: 500,
                                        lineHeight: 1.2,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        flex: 1
                                    }}
                                >
                                    {child.data?.title || child.data?.content || child.type || 'Element'}
                                </Typography>

                                {/* Mini sticky note footer */}
                                <Box sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    mt: 0.5,
                                    pt: 0.5,
                                    borderTop: '1px solid rgba(0, 0, 0, 0.1)'
                                }}>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            fontSize: '7px',
                                            color: '#999',
                                            fontWeight: 400
                                        }}
                                    >
                                        {child.data?.type || 'item'}
                                    </Typography>
                                    <Box
                                        sx={{
                                            width: 6,
                                            height: 6,
                                            borderRadius: '50%',
                                            backgroundColor: child.type === 'stickyNote' ? '#FBBF24' :
                                                child.type === 'cardNode' ? '#17a2b8' :
                                                    child.type === 'imageNode' ? '#dc3545' : '#6c757d',
                                        }}
                                    />
                                </Box>
                            </Box>
                        ))}

                        {(!groupData?.children || groupData.children.length === 0) && (
                            <Box sx={{
                                gridColumn: '1 / -1',
                                p: 2,
                                textAlign: 'center',
                                color: '#666',
                                fontSize: '12px'
                            }}>
                                No elements in this group
                            </Box>
                        )}
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default GroupNode;
