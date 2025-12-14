import { useCallback, useEffect, useRef } from 'react';
import { Node, Edge } from '@xyflow/react';
import { autoSaveCanvas } from '../api/projects';
import { captureCanvasScreenshot } from '../utils/canvasCapture';

interface UseAutoSaveProps {
    projectId: string | null;
    nodes: Node[];
    edges: Edge[];
    comments?: any[];
    isEnabled?: boolean;
    debounceMs?: number;
    canvasElementRef?: React.RefObject<HTMLElement | null>;
}

export const useAutoSave = ({
    projectId,
    nodes,
    edges,
    comments = [],
    isEnabled = true,
    debounceMs = 5000,
    canvasElementRef
}: UseAutoSaveProps) => {
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const lastSavedRef = useRef<{ nodes: Node[]; edges: Edge[]; comments: any[] } | null>(null);

    const saveCanvas = useCallback(async () => {
        if (!projectId || !isEnabled) {
            console.log('Auto-save skipped: projectId =', projectId, 'isEnabled =', isEnabled);
            return;
        }

        try {
            console.log('Auto-saving canvas data...');

            // Capture thumbnail if canvas element is available (with size optimization)
            let thumbnail = null;
            if (canvasElementRef?.current) {
                try {
                    console.log('Capturing canvas thumbnail...');
                    thumbnail = await captureCanvasScreenshot(canvasElementRef.current, {
                        width: 400, // Reduced size
                        height: 300, // Reduced size
                        quality: 0.6, // Lower quality for smaller file
                        backgroundColor: '#F2F2F3'
                    });
                    console.log('Thumbnail captured successfully');
                } catch (thumbnailError) {
                    console.warn('Failed to capture thumbnail:', thumbnailError);
                }
            }

            // Prepare canvas data with size optimization
            const canvasData = {
                nodes: nodes.map(node => ({
                    ...node,
                    // Remove any large data that might not be essential for autosave
                    data: node.data ? {
                        ...node.data,
                        // Remove large image data from autosave if present
                        images: node.data.images ? node.data.images.map((img: any) => ({
                            name: img.name,
                            url: img.url,
                            // Don't include the actual image data in autosave
                        })) : undefined
                    } : undefined
                })),
                edges,
                comments: comments || [],
                thumbnail: thumbnail || undefined
            };

            // Check payload size before sending
            const payloadSize = JSON.stringify(canvasData).length;
            const payloadSizeMB = payloadSize / (1024 * 1024);

            if (payloadSizeMB > 5) { // If payload is larger than 5MB
                console.warn(`Payload size is ${payloadSizeMB.toFixed(2)}MB, which is too large. Skipping autosave.`);
                return;
            }

            await autoSaveCanvas(projectId, canvasData);
            lastSavedRef.current = { nodes, edges, comments };
            console.log('Canvas auto-saved successfully');
        } catch (error: any) {
            console.error('Auto-save failed:', error);

            // Log specific error messages for debugging
            if (error.message?.includes('too large')) {
                console.warn('Auto-save skipped due to large payload size');
            } else {
                console.error('Auto-save error:', error.message || 'Unknown error');
            }
        }
    }, [projectId, nodes, edges, comments, isEnabled, canvasElementRef]);

    const debouncedSave = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            saveCanvas();
        }, debounceMs);
    }, [saveCanvas, debounceMs]);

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

    // Auto-save when canvas changes
    useEffect(() => {
        if (hasCanvasChanged() && projectId && isEnabled) {
            console.log('Canvas changed, scheduling auto-save...');
            debouncedSave();
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [nodes, edges, comments, projectId, debouncedSave, hasCanvasChanged, isEnabled]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return {
        saveCanvas,
        hasCanvasChanged
    };
};
