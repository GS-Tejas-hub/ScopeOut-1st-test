import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import { useReactFlow } from '@xyflow/react';
import CommentInput from './CommentInput';
import CommentPin from './CommentPin';
import CommentHover from './CommentHover';
import CommentDetail from './CommentDetail';
import { useUser } from '../../../context/UserContext';

export interface Comment {
    id: string;
    text: string;
    position: { x: number; y: number }; // Current position (can be moved)
    originalPosition: { x: number; y: number }; // Original pin position (never changes)
    author: {
        name: string;
        avatar?: string;
    };
    timestamp: string;
    replies?: Comment[];
    isResolved?: boolean;
    isFollowingThread?: boolean;
    isPinned?: boolean;
    isUnread?: boolean;
    createdAt: string;
    selectedColor?: string; // Color for the comment pin and line
    // New fields for component association
    attachedToComponent?: string; // Component (node) ID this comment is attached to
    componentRelativePosition?: { x: number; y: number }; // Position relative to component
}

interface CommentSystemProps {
    canvasId?: string; // Make optional for fallback
    currentUser: {
        name: string;
        avatar?: string;
    };
    triggerCommentMode?: boolean;
    onCommentModeTriggered?: () => void;
    clickPosition?: { x: number; y: number } | null;
    onCommentPlaced?: () => void;
    isCommentMode?: boolean;
    // New props for component integration
    nodes?: any[]; // Array of canvas nodes/components
    onNodePositionChange?: (handler: (nodeId: string, newPosition: { x: number; y: number }) => void) => void;
    // Fallback props for when API is not available
    initialComments?: Comment[];
    onAddComment?: (comment: Omit<Comment, 'id' | 'createdAt'>) => void;
    onUpdateComment?: (id: string, updates: Partial<Comment>) => void;
    onDeleteComment?: (id: string) => void;
    onAddReply?: (commentId: string, reply: string) => void;
}


const CommentSystem: React.FC<CommentSystemProps> = ({
    canvasId,
    currentUser,
    triggerCommentMode = false,
    onCommentModeTriggered,
    clickPosition = null,
    onCommentPlaced,
    isCommentMode = false,
    nodes = [],
    onNodePositionChange,
    // Fallback props
    initialComments = [],
    onAddComment: fallbackAddComment,
    onUpdateComment: fallbackUpdateComment,
    onDeleteComment: fallbackDeleteComment,
    onAddReply: fallbackAddReply,
}) => {
    const { user } = useUser();
    const reactFlowInstance = useReactFlow();
    // Debug logs removed to reduce console spam

    // State to track viewport changes
    const [currentViewport, setCurrentViewport] = useState(reactFlowInstance.getViewport());

    // Use fallback comments management since we're using project-based comments
    const [localComments, setLocalComments] = useState<Comment[]>(initialComments);

    // Update local comments when initialComments change
    useEffect(() => {
        console.log('CommentSystem: initialComments changed:', initialComments);
        setLocalComments(initialComments);
    }, [initialComments]);

    // Fallback comment management functions
    const addComment = useCallback(async (comment: Omit<Comment, 'id' | 'createdAt'>) => {
        const newComment: Comment = {
            ...comment,
            id: `comment-${Date.now()}`,
            createdAt: new Date().toISOString(),
        };
        setLocalComments(prev => [...prev, newComment]);
        if (fallbackAddComment) {
            fallbackAddComment(comment);
        }
    }, [fallbackAddComment]);

    const updateComment = useCallback(async (commentId: string, updates: Partial<Comment>) => {
        setLocalComments(prev => prev.map(comment =>
            comment.id === commentId ? { ...comment, ...updates } : comment
        ));
        if (fallbackUpdateComment) {
            fallbackUpdateComment(commentId, updates);
        }
    }, [fallbackUpdateComment]);

    const deleteComment = useCallback(async (commentId: string) => {
        setLocalComments(prev => prev.filter(comment => comment.id !== commentId));
        if (fallbackDeleteComment) {
            fallbackDeleteComment(commentId);
        }
    }, [fallbackDeleteComment]);

    const addReply = useCallback(async (commentId: string, replyText: string) => {
        const newReply: Comment = {
            id: `reply-${Date.now()}`,
            text: replyText,
            position: { x: 0, y: 0 }, // Replies don't have positions
            originalPosition: { x: 0, y: 0 }, // Replies don't have original positions
            author: {
                name: user?.fullName || currentUser.name,
                avatar: user?.avatar || currentUser.avatar
            },
            timestamp: 'a few seconds ago',
            createdAt: new Date().toISOString()
        };

        setLocalComments(prev => prev.map(comment =>
            comment.id === commentId
                ? { ...comment, replies: [...(comment.replies || []), newReply] }
                : comment
        ));

        if (fallbackAddReply) {
            fallbackAddReply(commentId, replyText);
        }
    }, [user, currentUser, fallbackAddReply]);

    const updateCommentColor = useCallback(async (commentId: string, color: string) => {
        updateComment(commentId, { selectedColor: color });
    }, [updateComment]);

    const updateCommentResolved = useCallback(async (commentId: string, isResolved: boolean) => {
        updateComment(commentId, { isResolved });
    }, [updateComment]);

    const updateCommentFollowStatus = useCallback(async (commentId: string, isFollowingThread: boolean) => {
        updateComment(commentId, { isFollowingThread });
    }, [updateComment]);

    const updateCommentReadStatus = useCallback(async (commentId: string, isUnread: boolean) => {
        updateComment(commentId, { isUnread });
    }, [updateComment]);

    const updateCommentPinStatus = useCallback(async (commentId: string, isPinned: boolean) => {
        updateComment(commentId, { isPinned });
    }, [updateComment]);

    // Use local comments instead of hook comments
    const comments = localComments;

    // Debug logging
    useEffect(() => {
        console.log('CommentSystem: comments to render:', comments);
        console.log('CommentSystem: comments count:', comments.length);
    }, [comments]);

    const [activeCommentId, setActiveCommentId] = useState<string | null>(null);

    // Update existing comments to use real user data if they have "Current User"
    useEffect(() => {
        if (user?.fullName && comments.some(comment => comment.author.name === "Current User")) {
            console.log('Updating existing comments with real user data');
            // This would need to be handled by the parent component
            // For now, we'll just log it
        }
    }, [user, comments]);
    const [hoveredCommentId, setHoveredCommentId] = useState<string | null>(null);
    const [inputPosition, setInputPosition] = useState<{ x: number; y: number } | null>(null);
    const [isInputMode, setIsInputMode] = useState(false);
    const [isCommentDragging, setIsCommentDragging] = useState(false);
    const [pendingCommentExpansion, setPendingCommentExpansion] = useState<{
        position: { x: number; y: number };
        text: string;
    } | null>(null);
    const [notifications, setNotifications] = useState<{ [commentId: string]: boolean }>({});
    const containerRef = useRef<HTMLDivElement>(null);
    const previousNodesRef = useRef<any[]>(nodes);

    // Helper function to transform canvas coordinates to screen coordinates
    const transformPosition = useCallback((position: { x: number; y: number }) => {
        return {
            x: position.x * currentViewport.zoom + currentViewport.x,
            y: position.y * currentViewport.zoom + currentViewport.y
        };
    }, [currentViewport]);

    // Listen for viewport changes and update state
    useEffect(() => {
        const handleViewportChange = () => {
            const newViewport = reactFlowInstance.getViewport();
            setCurrentViewport(newViewport);
        };

        // Set up a periodic check for viewport changes
        // ReactFlow doesn't provide a direct viewport change event, so we poll
        const intervalId = setInterval(handleViewportChange, 16); // ~60fps

        return () => {
            clearInterval(intervalId);
        };
    }, [reactFlowInstance]);

    // Helper function to find the closest component to a given position
    const findClosestComponent = useCallback((position: { x: number; y: number }, maxDistance = 150) => {
        let closestNode: any = null;
        let minDistance = Infinity;

        nodes.forEach(node => {
            // Calculate distance from comment position to node center
            const nodeCenter = {
                x: node.position.x + (node.width || 200) / 2,
                y: node.position.y + (node.height || 100) / 2
            };

            const distance = Math.sqrt(
                Math.pow(position.x - nodeCenter.x, 2) +
                Math.pow(position.y - nodeCenter.y, 2)
            );

            if (distance < minDistance && distance <= maxDistance) {
                minDistance = distance;
                closestNode = node;
            }
        });

        return closestNode;
    }, [nodes]);


    // Handle sending a new comment
    const handleSendComment = useCallback((commentText: string) => {
        if (!inputPosition) return;

        // Find the closest component to attach this comment to
        const closestComponent = findClosestComponent(inputPosition);

        const newComment: Omit<Comment, 'id' | 'createdAt'> = {
            text: commentText,
            position: inputPosition, // Current position (will be updated when moved)
            originalPosition: inputPosition, // Original position (never changes)
            author: {
                name: user?.fullName || currentUser.name,
                avatar: user?.avatar || currentUser.avatar
            },
            timestamp: 'a few seconds ago',
            isResolved: false,
            selectedColor: '#9E9E9E', // Default color
            // Add component attachment if a nearby component was found
            ...(closestComponent ? {
                attachedToComponent: closestComponent.id,
                componentRelativePosition: {
                    x: inputPosition.x - closestComponent.position.x,
                    y: inputPosition.y - closestComponent.position.y
                }
            } : {})
        };

        // Comment created with component attachment if nearby component found

        // Store position and text for pending expansion
        setPendingCommentExpansion({
            position: inputPosition,
            text: commentText
        });

        // Clear input state
        setInputPosition(null);
        setIsInputMode(false);

        // Call parent to add the comment
        if (canvasId) {
            addComment(newComment);
        } else if (fallbackAddComment) {
            fallbackAddComment(newComment);
        }

        // Notify parent that comment was placed
        if (onCommentPlaced) {
            onCommentPlaced();
        }
    }, [inputPosition, currentUser, addComment, onCommentPlaced, findClosestComponent]);

    // Handle canceling comment input
    const handleCancelComment = useCallback(() => {
        setIsInputMode(false);
        setInputPosition(null);
    }, []);

    // Clear notification for a specific comment
    const clearNotification = useCallback((commentId: string) => {
        setNotifications(prev => {
            const newNotifications = { ...prev };
            delete newNotifications[commentId];
            return newNotifications;
        });
        // Mark comment as read
        if (canvasId) {
            updateCommentReadStatus(commentId, false);
        } else if (fallbackUpdateComment) {
            fallbackUpdateComment(commentId, { isUnread: false });
        }
    }, [canvasId, updateCommentReadStatus, fallbackUpdateComment]);

    // Handle clicking on a comment pin
    const handleCommentClick = useCallback((commentId: string) => {
        setActiveCommentId(prev => prev === commentId ? null : commentId);
        setInputPosition(null);
        setIsInputMode(false);

        // Clear notification when opening a comment
        if (notifications[commentId]) {
            clearNotification(commentId);
        }
    }, [notifications, clearNotification]);

    // Handle hovering over a comment pin
    const handleCommentHover = useCallback((commentId: string) => {
        if (activeCommentId !== commentId && !isInputMode) {
            setHoveredCommentId(commentId);
        }
    }, [activeCommentId, isInputMode]);

    // Handle leaving comment hover
    const handleCommentLeave = useCallback(() => {
        setHoveredCommentId(null);
    }, []);

    // Handle closing expanded comment
    const handleCloseComment = useCallback((commentId: string) => {
        if (activeCommentId === commentId) {
            setActiveCommentId(null);
        }
    }, [activeCommentId]);

    // Handle adding a reply
    const handleAddReply = useCallback(async (commentId: string, replyText: string) => {
        if (canvasId) {
            await addReply(commentId, replyText);
        } else if (fallbackAddReply) {
            fallbackAddReply(commentId, replyText);
        }

        // Check if the reply is from a different user and the thread is being followed
        const comment = comments.find(c => c.id === commentId);
        if (comment && comment.isFollowingThread && comment.author.name !== (user?.fullName || currentUser.name)) {
            // Show notification for replies from other users
            setNotifications(prev => ({
                ...prev,
                [commentId]: true
            }));
            // Mark comment as unread
            if (canvasId) {
                updateCommentReadStatus(commentId, true);
            } else if (fallbackUpdateComment) {
                fallbackUpdateComment(commentId, { isUnread: true });
            }
        }
    }, [canvasId, addReply, fallbackAddReply, comments, currentUser.name, user, updateCommentReadStatus, fallbackUpdateComment]);

    // Handle resolving a comment
    const handleResolveComment = useCallback((commentId: string, resolved: boolean) => {
        if (canvasId) {
            updateCommentResolved(commentId, resolved);
        } else if (fallbackUpdateComment) {
            fallbackUpdateComment(commentId, { isResolved: resolved });
        }
    }, [canvasId, updateCommentResolved, fallbackUpdateComment]);

    // Handle marking comment as unread
    const handleMarkUnread = useCallback((commentId: string) => {
        if (canvasId) {
            updateCommentReadStatus(commentId, true);
        } else if (fallbackUpdateComment) {
            fallbackUpdateComment(commentId, { isUnread: true });
        }
    }, [canvasId, updateCommentReadStatus, fallbackUpdateComment]);

    // Handle following/unfollowing thread
    const handleFollowThread = useCallback((commentId: string, follow: boolean) => {
        if (canvasId) {
            updateCommentFollowStatus(commentId, follow);
        } else if (fallbackUpdateComment) {
            fallbackUpdateComment(commentId, { isFollowingThread: follow });
        }

        // Clear notification when unfollowing
        if (!follow) {
            setNotifications(prev => {
                const newNotifications = { ...prev };
                delete newNotifications[commentId];
                return newNotifications;
            });
        }
    }, [canvasId, updateCommentFollowStatus, fallbackUpdateComment]);

    // Handle pinning/unpinning comment
    const handlePin = useCallback((commentId: string) => {
        const comment = comments.find(c => c.id === commentId);
        if (comment) {
            if (canvasId) {
                updateCommentPinStatus(commentId, !comment.isPinned);
            } else if (fallbackUpdateComment) {
                fallbackUpdateComment(commentId, { isPinned: !comment.isPinned });
            }
        }
    }, [canvasId, comments, updateCommentPinStatus, fallbackUpdateComment]);

    // Handle position change during drag
    const handlePositionChange = useCallback((commentId: string, newPosition: { x: number; y: number }) => {
        // Find if the comment should be attached to a different component at the new position
        const closestComponent = findClosestComponent(newPosition);
        const comment = comments.find(c => c.id === commentId);

        if (comment) {
            const updates: Partial<Comment> = {
                position: newPosition
            };

            // If there's a closest component, attach to it
            if (closestComponent) {
                updates.attachedToComponent = closestComponent.id;
                updates.componentRelativePosition = {
                    x: newPosition.x - closestComponent.position.x,
                    y: newPosition.y - closestComponent.position.y
                };
                // Comment attached to nearby component
            } else {
                // If no component is nearby, detach the comment
                updates.attachedToComponent = undefined;
                updates.componentRelativePosition = undefined;
                // Comment detached from any component
            }

            if (canvasId) {
                updateComment(commentId, updates);
            } else if (fallbackUpdateComment) {
                fallbackUpdateComment(commentId, updates);
            }
        }
    }, [canvasId, updateComment, fallbackUpdateComment, findClosestComponent, comments]);

    // Handle copying link
    const handleCopyLink = useCallback((commentId: string) => {
        // This will be handled by the context menu component
        console.log('Link copied for comment:', commentId);
    }, []);

    // Handle deleting comment
    const handleDeleteComment = useCallback((commentId: string) => {
        if (canvasId) {
            deleteComment(commentId);
        } else if (fallbackDeleteComment) {
            fallbackDeleteComment(commentId);
        }
        // Close the comment detail if it's the active one
        if (activeCommentId === commentId) {
            setActiveCommentId(null);
        }
    }, [canvasId, deleteComment, fallbackDeleteComment, activeCommentId]);


    // Handle color change
    const handleColorChange = useCallback((commentId: string, color: string) => {
        if (canvasId) {
            updateCommentColor(commentId, color);
        } else if (fallbackUpdateComment) {
            fallbackUpdateComment(commentId, { selectedColor: color });
        }
    }, [canvasId, updateCommentColor, fallbackUpdateComment]);

    // Function to handle component position changes and update attached comment positions
    const handleNodePositionChange = useCallback((nodeId: string, newPosition: { x: number; y: number }) => {
        // Find the node in our previous nodes ref to calculate delta
        const prevNode = previousNodesRef.current.find(node => node.id === nodeId);
        if (!prevNode) {
            return;
        }

        const deltaX = newPosition.x - prevNode.position.x;
        const deltaY = newPosition.y - prevNode.position.y;

        // Update positions of comments attached to this component
        comments.forEach(comment => {
            if (comment.attachedToComponent === nodeId) {
                const newCommentPosition = {
                    x: comment.position.x + deltaX,
                    y: comment.position.y + deltaY
                };
                if (canvasId) {
                    updateComment(comment.id, { position: newCommentPosition });
                } else if (fallbackUpdateComment) {
                    fallbackUpdateComment(comment.id, { position: newCommentPosition });
                }
            }
        });

        // Update the node position in our ref
        previousNodesRef.current = previousNodesRef.current.map(node =>
            node.id === nodeId ? { ...node, position: newPosition } : node
        );
    }, [canvasId, comments, updateComment, fallbackUpdateComment]);

    // Expose the position change handler to parent via callback ref
    useEffect(() => {
        if (onNodePositionChange) {
            onNodePositionChange(handleNodePositionChange);
        }
    }, [onNodePositionChange, handleNodePositionChange]);

    // Handle trigger comment mode from parent
    useEffect(() => {
        if (triggerCommentMode) {
            // Use click position if provided, otherwise use center of canvas
            if (clickPosition) {
                // Convert screen coordinates to canvas coordinates
                const canvasPosition = {
                    x: (clickPosition.x - currentViewport.x) / currentViewport.zoom,
                    y: (clickPosition.y - currentViewport.y) / currentViewport.zoom
                };
                setInputPosition(canvasPosition);
            } else {
                // Set a default position for the comment input (center of canvas area)
                const canvasContainer = containerRef.current;
                if (canvasContainer) {
                    const rect = canvasContainer.getBoundingClientRect();
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    // Convert screen coordinates to canvas coordinates
                    const canvasPosition = {
                        x: (centerX - currentViewport.x) / currentViewport.zoom,
                        y: (centerY - currentViewport.y) / currentViewport.zoom
                    };
                    setInputPosition(canvasPosition);
                } else {
                    // Fallback to viewport center
                    const centerX = window.innerWidth / 2;
                    const centerY = window.innerHeight / 2;
                    // Convert screen coordinates to canvas coordinates
                    const canvasPosition = {
                        x: (centerX - currentViewport.x) / currentViewport.zoom,
                        y: (centerY - currentViewport.y) / currentViewport.zoom
                    };
                    setInputPosition(canvasPosition);
                }
            }
            setIsInputMode(true);

            // Notify parent that we've triggered comment mode
            if (onCommentModeTriggered) {
                onCommentModeTriggered();
            }
        }
    }, [triggerCommentMode, onCommentModeTriggered, clickPosition, currentViewport]);

    // Handle comment mode toggle - hide expanded comments when mode is turned off
    useEffect(() => {
        if (!isCommentMode) {
            // When comment mode is turned off, hide any expanded comments
            setIsInputMode(false);
            setInputPosition(null);
            setActiveCommentId(null); // Clear active comment
        }
    }, [isCommentMode]);

    // Watch for newly added comments and auto-expand them
    useEffect(() => {
        if (pendingCommentExpansion && comments.length > 0) {
            // Find the comment that matches our pending expansion
            const newComment = comments.find(c =>
                Math.abs(c.position.x - pendingCommentExpansion.position.x) < 5 &&
                Math.abs(c.position.y - pendingCommentExpansion.position.y) < 5 &&
                c.text === pendingCommentExpansion.text
            );

            if (newComment) {
                console.log('Auto-expanding newly created comment:', newComment.id);
                setActiveCommentId(newComment.id);
                setPendingCommentExpansion(null); // Clear pending state
            }
        }
    }, [comments, pendingCommentExpansion]);

    // Handle clicks outside comment elements to close input or active comment
    useEffect(() => {
        const handleGlobalClick = (event: MouseEvent) => {
            const target = event.target as Node;

            // Check if click is outside the comment system container
            if (containerRef.current && !containerRef.current.contains(target)) {
                // If in input mode, cancel the comment input
                if (isInputMode) {
                    handleCancelComment();
                }
                // If there's an active comment, close it
                else if (activeCommentId) {
                    setActiveCommentId(null);
                }
            }
            // Check if click is inside container but outside comment detail boxes
            else if (containerRef.current && containerRef.current.contains(target)) {
                // Check if click is on a comment detail element or its children
                const clickedElement = target as Element;
                const isClickOnCommentDetail = clickedElement.closest('[data-comment-component]') !== null;

                // If click is inside container but not on comment detail, close active comment
                if (!isClickOnCommentDetail && activeCommentId && !isInputMode) {
                    setActiveCommentId(null);
                }
            }
        };

        // Always listen for global clicks when we have input mode or active comment
        if (isInputMode || activeCommentId) {
            document.addEventListener('mousedown', handleGlobalClick);
            return () => document.removeEventListener('mousedown', handleGlobalClick);
        }
    }, [isInputMode, activeCommentId, handleCancelComment]);

    // Get active and hovered comments for display
    const activeComment = activeCommentId ? comments.find(c => c.id === activeCommentId) : null;
    const hoveredComment = hoveredCommentId ? comments.find(c => c.id === hoveredCommentId) : null;

    return (
        <>
            {/* Overlay when comment detail is open */}
            {activeComment && (
                <Box
                    sx={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        backgroundColor: 'transparent', // Invisible overlay
                        zIndex: 99, // Below comment system but above canvas
                        pointerEvents: 'auto',
                    }}
                    onClick={() => setActiveCommentId(null)} // Close comment on overlay click
                />
            )}

            <Box
                ref={containerRef}
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none', // Allow clicks to pass through to canvas
                    zIndex: 100,
                }}
            >
                {/* Render comment input with pin and line */}
                {isInputMode && inputPosition && (() => {
                    const transformedInputPosition = transformPosition(inputPosition);
                    return (
                        <>
                            {/* Pin dot for input state */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: transformedInputPosition.x + 8, // Center the 16px dot
                                    top: transformedInputPosition.y + 8,
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '50%',
                                    backgroundColor: '#6A6E7B',
                                    zIndex: 1001,
                                    pointerEvents: 'none',
                                }}
                            />

                            {/* Connecting line for input state */}
                            <svg
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%',
                                    pointerEvents: 'none',
                                    zIndex: 999,
                                    overflow: 'visible',
                                }}
                            >
                                <line
                                    x1={transformedInputPosition.x + 16} // Center of pin
                                    y1={transformedInputPosition.y + 16}
                                    x2={transformedInputPosition.x + 60} // Left edge of input box
                                    y2={transformedInputPosition.y + 16} // Center height aligned with pin center
                                    stroke="#6A6E7B"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>

                            <Box sx={{ pointerEvents: 'auto' }}>
                                <CommentInput
                                    position={transformedInputPosition}
                                    onSend={handleSendComment}
                                    onCancel={handleCancelComment}
                                />
                            </Box>
                        </>
                    );
                })()}

                {/* Render comment pins (for non-active comments) */}
                {comments
                    .filter(comment => comment.id !== activeCommentId)
                    .map((comment) => {
                        const transformedPosition = transformPosition(comment.position);
                        return (
                            <Box
                                key={comment.id}
                                sx={{ pointerEvents: 'auto' }}
                                onMouseEnter={() => handleCommentHover(comment.id)}
                                onMouseLeave={handleCommentLeave}
                            >
                                <CommentPin
                                    position={transformedPosition}
                                    onClick={() => handleCommentClick(comment.id)}
                                    onPositionChange={(newScreenPosition) => {
                                        // During drag, update the comment's canvas position
                                        // Convert screen coordinates back to canvas coordinates
                                        const canvasPosition = {
                                            x: (newScreenPosition.x - currentViewport.x) / currentViewport.zoom,
                                            y: (newScreenPosition.y - currentViewport.y) / currentViewport.zoom
                                        };

                                        // Update the comment's position in canvas coordinates
                                        // This will cause a re-render with the new transformed position
                                        handlePositionChange(comment.id, canvasPosition);
                                    }}
                                    avatarUrl={comment.author.avatar}
                                    userName={comment.author.name}
                                    commentCount={1 + (comment.replies?.length || 0)}
                                    onDragStateChange={(isDragging) => setIsCommentDragging(isDragging)}
                                    isAttachedToComponent={!!comment.attachedToComponent}
                                    isResolved={comment.isResolved}
                                    selectedColor={comment.selectedColor || '#D32F2F'}
                                    hasNotification={comment.isUnread || (notifications[comment.id] && comment.isFollowingThread)}
                                />
                            </Box>
                        );
                    })}

                {/* Render comment hover preview - hide when dragging */}
                {hoveredComment && hoveredComment.id !== activeCommentId && !isCommentDragging && (() => {
                    const transformedPosition = transformPosition(hoveredComment.position);
                    return (
                        <Box
                            sx={{ pointerEvents: 'auto' }}
                            onMouseEnter={() => handleCommentHover(hoveredComment.id)}
                            onMouseLeave={handleCommentLeave}
                        >
                            <CommentHover
                                position={transformedPosition}
                                onClick={() => handleCommentClick(hoveredComment.id)}
                                onPositionChange={(newScreenPosition) => {
                                    // Convert screen coordinates back to canvas coordinates
                                    const canvasPosition = {
                                        x: (newScreenPosition.x - currentViewport.x) / currentViewport.zoom,
                                        y: (newScreenPosition.y - currentViewport.y) / currentViewport.zoom
                                    };
                                    handlePositionChange(hoveredComment.id, canvasPosition);
                                }}
                                comment={hoveredComment}
                            />
                        </Box>
                    );
                })()}

                {/* Render active comment detail (only one can be expanded) */}
                {activeComment && (() => {
                    const transformedPosition = transformPosition(activeComment.position);
                    const transformedPinPosition = transformPosition(activeComment.position);
                    return (
                        <Box key={activeComment.id} sx={{ pointerEvents: 'auto' }}>
                            <CommentDetail
                                position={{
                                    x: transformedPosition.x + 60, // Offset from current position
                                    y: transformedPosition.y // Center the box
                                }}
                                pinPosition={transformedPinPosition} // Current pin position for tethering (moves with avatar)
                                comment={activeComment}
                                onClose={() => handleCloseComment(activeComment.id)}
                                onReply={(reply) => handleAddReply(activeComment.id, reply)}
                                onResolve={(resolved) => handleResolveComment(activeComment.id, resolved)}
                                onMarkUnread={() => handleMarkUnread(activeComment.id)}
                                onFollowThread={(follow) => handleFollowThread(activeComment.id, follow)}
                                onPin={() => handlePin(activeComment.id)}
                                onCopyLink={() => handleCopyLink(activeComment.id)}
                                onDelete={() => handleDeleteComment(activeComment.id)}
                                onPositionChange={() => {
                                    // Don't update the comment's position when dragging the detail box
                                    // This keeps the dot fixed while allowing the comment box to move
                                    // The dot position should only change when the avatar is moved
                                }}
                                onDragStateChange={(isDragging) => {
                                    setIsCommentDragging(isDragging);
                                }}
                                onColorChange={(color) => handleColorChange(activeComment.id, color)}
                            />
                        </Box>
                    );
                })()}

            </Box>
        </>
    );
};

export default CommentSystem;
