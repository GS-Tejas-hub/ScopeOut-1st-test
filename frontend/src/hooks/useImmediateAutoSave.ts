import { useCallback, useRef } from 'react';
import { Node, Edge } from '@xyflow/react';
import { autoSaveCanvas } from '../api/projects';
import { captureCanvasScreenshot } from '../utils/canvasCapture';

/**
 * Enhanced auto-save hook with notification support
 * 
 * Features:
 * - Immediate saves for critical actions (add, delete, rename)
 * - Debounced saves for content changes (editing, moving)
 * - Real-time notifications for save status
 * - Error handling with user feedback
 * - Thumbnail capture for visual previews
 */

interface UseImmediateAutoSaveProps {
    projectId: string | null;
    nodes: Node[];
    edges: Edge[];
    comments?: any[];
    isEnabled?: boolean;
    debounceMs?: number;
    canvasElementRef?: React.RefObject<HTMLElement | null>;
    onNotification?: (message: string, severity: 'success' | 'error' | 'warning' | 'info') => void;
    onStatusChange?: (status: 'saving' | 'saved' | 'error' | 'idle') => void;
    actionType?: 'immediate' | 'debounced';
}

export const useImmediateAutoSave = ({
    projectId,
    nodes,
    edges,
    comments = [],
    isEnabled = true,
    debounceMs = 3000, // Increased to 3 seconds to reduce auto-save frequency
    canvasElementRef,
    onNotification,
    onStatusChange,
    // actionType = 'debounced' // Removed unused parameter
}: UseImmediateAutoSaveProps) => {
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const lastSavedRef = useRef<{ nodes: Node[]; edges: Edge[]; comments: any[] } | null>(null);
    const isSavingRef = useRef(false);
    // const lastNotificationTimeRef = useRef<number>(0); // Removed unused variable
    // const notificationThrottleMs = 5000; // Removed unused variable

    const saveCanvas = useCallback(async () => {
        if (!projectId || !isEnabled || isSavingRef.current) {
            console.log('Auto-save skipped: projectId =', projectId, 'isEnabled =', isEnabled, 'isSaving =', isSavingRef.current);
            return;
        }

        try {
            isSavingRef.current = true;
            console.log('Auto-saving canvas data...');

            // Update status to saving
            if (onStatusChange) {
                onStatusChange('saving');
            }

            // Capture thumbnail if canvas element is available (optimized for smaller size)
            // Skip thumbnail for very large canvases to prevent 413 errors
            let thumbnail = null;
            const shouldCaptureThumbnail = nodes.length < 50 && edges.length < 100; // Skip for large canvases

            if (canvasElementRef?.current && shouldCaptureThumbnail) {
                try {
                    console.log('Capturing canvas thumbnail...');
                    thumbnail = await captureCanvasScreenshot(canvasElementRef.current, {
                        width: 400,  // Reduced from 800
                        height: 300, // Reduced from 600
                        quality: 0.6, // Reduced from 0.9
                        backgroundColor: '#F2F2F3'
                    });
                    console.log('Thumbnail captured successfully');
                } catch (thumbnailError) {
                    console.warn('Failed to capture thumbnail:', thumbnailError);
                }
            } else if (!shouldCaptureThumbnail) {
                console.log('Skipping thumbnail capture for large canvas');
            }

            // Prepare payload and validate size
            const payload = { nodes, edges, comments, thumbnail };
            const payloadString = JSON.stringify(payload);
            const payloadSizeKB = new Blob([payloadString]).size / 1024;

            console.log('Payload size:', payloadSizeKB.toFixed(2), 'KB');

            // If payload is too large, skip thumbnail
            if (payloadSizeKB > 500) { // 500KB limit
                console.warn('Payload too large, removing thumbnail to reduce size');
                payload.thumbnail = null;

                if (onNotification) {
                    onNotification('Large canvas detected, saving without thumbnail', 'warning');
                }
            }

            await autoSaveCanvas(projectId, { ...payload, thumbnail: payload.thumbnail || undefined });
            lastSavedRef.current = { nodes, edges, comments };
            console.log('Canvas auto-saved successfully');

            // Update status to saved
            if (onStatusChange) {
                onStatusChange('saved');
                // Reset to idle after a short delay
                setTimeout(() => {
                    onStatusChange('idle');
                }, 2000);
            }
        } catch (error) {
            console.error('Auto-save failed:', error);

            // Update status to error
            if (onStatusChange) {
                onStatusChange('error');
                // Reset to idle after a longer delay for errors
                setTimeout(() => {
                    onStatusChange('idle');
                }, 5000);
            }

            // Still show error notification for important errors
            if (onNotification) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to save changes';
                onNotification(`Save failed: ${errorMessage}`, 'error');
            }
        } finally {
            isSavingRef.current = false;
        }
    }, [projectId, nodes, edges, comments, isEnabled, canvasElementRef, onNotification, onStatusChange]);

    const debouncedSave = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            saveCanvas();
        }, debounceMs);
    }, [saveCanvas, debounceMs]);

    // Immediate save for critical actions
    const immediateSave = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        saveCanvas();
    }, [saveCanvas]);

    // Check if canvas data has changed
    const hasCanvasChanged = useCallback(() => {
        if (!lastSavedRef.current) return true;

        const lastSaved = lastSavedRef.current;
        return (
            JSON.stringify(nodes) !== JSON.stringify(lastSaved.nodes) ||
            JSON.stringify(edges) !== JSON.stringify(lastSaved.edges) ||
            JSON.stringify(comments) !== JSON.stringify(lastSaved.comments)
        );
    }, [nodes, edges, comments]);

    // Manual save trigger (no automatic saving)
    const triggerAutoSave = useCallback((action: 'immediate' | 'debounced' = 'immediate') => {
        if (projectId && isEnabled) {
            console.log(`Manual save triggered...`);
            if (action === 'immediate') {
                // Update actionType for immediate saves
                const immediateSaveWithType = async () => {
                    if (!projectId || !isEnabled || isSavingRef.current) {
                        console.log('Auto-save skipped: projectId =', projectId, 'isEnabled =', isEnabled, 'isSaving =', isSavingRef.current);
                        return;
                    }

                    try {
                        isSavingRef.current = true;
                        console.log('Auto-saving canvas data...');

                        // Update status to saving
                        if (onStatusChange) {
                            onStatusChange('saving');
                        }

                        // Capture thumbnail if canvas element is available (optimized for smaller size)
                        // Skip thumbnail for very large canvases to prevent 413 errors
                        let thumbnail = null;
                        const shouldCaptureThumbnail = nodes.length < 50 && edges.length < 100; // Skip for large canvases

                        if (canvasElementRef?.current && shouldCaptureThumbnail) {
                            try {
                                console.log('Capturing canvas thumbnail...');
                                thumbnail = await captureCanvasScreenshot(canvasElementRef.current, {
                                    width: 400,  // Reduced from 800
                                    height: 300, // Reduced from 600
                                    quality: 0.6, // Reduced from 0.9
                                    backgroundColor: '#F2F2F3'
                                });
                                console.log('Thumbnail captured successfully');
                            } catch (thumbnailError) {
                                console.warn('Failed to capture thumbnail:', thumbnailError);
                            }
                        } else if (!shouldCaptureThumbnail) {
                            console.log('Skipping thumbnail capture for large canvas');
                        }

                        // Prepare payload and validate size
                        const payload = { nodes, edges, comments, thumbnail };
                        const payloadString = JSON.stringify(payload);
                        const payloadSizeKB = new Blob([payloadString]).size / 1024;

                        console.log('Payload size:', payloadSizeKB.toFixed(2), 'KB');

                        // If payload is too large, skip thumbnail
                        if (payloadSizeKB > 500) { // 500KB limit
                            console.warn('Payload too large, removing thumbnail to reduce size');
                            payload.thumbnail = null;

                            if (onNotification) {
                                onNotification('Large canvas detected, saving without thumbnail', 'warning');
                            }
                        }

                        await autoSaveCanvas(projectId, { ...payload, thumbnail: payload.thumbnail || undefined });
                        lastSavedRef.current = { nodes, edges };
                        console.log('Canvas auto-saved successfully');

                        // Update status to saved
                        if (onStatusChange) {
                            onStatusChange('saved');
                            // Reset to idle after a short delay
                            setTimeout(() => {
                                onStatusChange('idle');
                            }, 2000);
                        }
                    } catch (error) {
                        console.error('Auto-save failed:', error);

                        // Update status to error
                        if (onStatusChange) {
                            onStatusChange('error');
                            // Reset to idle after a longer delay for errors
                            setTimeout(() => {
                                onStatusChange('idle');
                            }, 5000);
                        }

                        // Still show error notification for important errors
                        if (onNotification) {
                            const errorMessage = error instanceof Error ? error.message : 'Failed to save changes';
                            onNotification(`Save failed: ${errorMessage}`, 'error');
                        }
                    } finally {
                        isSavingRef.current = false;
                    }
                };
                immediateSaveWithType();
            } else {
                debouncedSave();
            }
        }
    }, [hasCanvasChanged, projectId, isEnabled, debouncedSave, onNotification, onStatusChange, canvasElementRef, nodes, edges, comments]);

    // Cleanup function
    const cleanup = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    }, []);

    return {
        saveCanvas,
        immediateSave,
        triggerAutoSave,
        hasCanvasChanged,
        cleanup
    };
};
