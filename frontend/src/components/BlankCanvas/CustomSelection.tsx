import React, { useCallback, useEffect, useRef } from 'react';
import { useReactFlow, Node, getRectOfNodes, getNodesInside, getViewport } from '@xyflow/react';

interface CustomSelectionProps {
    children: React.ReactNode;
}

const CustomSelection: React.FC<CustomSelectionProps> = ({ children }) => {
    const { getNodes, getViewport, screenToFlowPosition, getIntersectingNodes } = useReactFlow();
    const selectionRef = useRef<HTMLDivElement>(null);
    const isSelecting = useRef(false);
    const startPos = useRef<{ x: number; y: number } | null>(null);
    const selectionBox = useRef<HTMLDivElement | null>(null);

    const clearAllSelections = useCallback(() => {
        // Remove selected class from all nodes
        const allNodeElements = document.querySelectorAll('.react-flow__node.selected');
        allNodeElements.forEach(element => {
            element.classList.remove('selected');
        });
    }, []);

    const handleMouseDown = useCallback((event: React.MouseEvent) => {
        if (event.button !== 0) return; // Only left mouse button

        const target = event.target as HTMLElement;
        // Don't start selection if clicking on a node or its children
        if (target.closest('.react-flow__node')) return;

        // Clear previous selections when starting a new selection
        clearAllSelections();

        isSelecting.current = true;
        startPos.current = { x: event.clientX, y: event.clientY };

        // Create selection box
        if (!selectionBox.current) {
            selectionBox.current = document.createElement('div');
            selectionBox.current.style.position = 'fixed';
            selectionBox.current.style.border = '1px solid #2979ff';
            selectionBox.current.style.backgroundColor = 'rgba(41, 121, 255, 0.1)';
            selectionBox.current.style.borderRadius = '4px';
            selectionBox.current.style.pointerEvents = 'none';
            selectionBox.current.style.zIndex = '1000';
            document.body.appendChild(selectionBox.current);
        }
    }, [clearAllSelections]);

    const handleClick = useCallback((event: React.MouseEvent) => {
        // Clear selections when clicking on empty space (not dragging)
        if (!isSelecting.current) {
            const target = event.target as HTMLElement;
            if (!target.closest('.react-flow__node')) {
                clearAllSelections();
            }
        }
    }, [clearAllSelections]);

    const handleMouseMove = useCallback((event: MouseEvent) => {
        if (!isSelecting.current || !startPos.current || !selectionBox.current) return;

        const currentX = event.clientX;
        const currentY = event.clientY;

        const left = Math.min(startPos.current.x, currentX);
        const top = Math.min(startPos.current.y, currentY);
        const width = Math.abs(currentX - startPos.current.x);
        const height = Math.abs(currentY - startPos.current.y);

        selectionBox.current.style.left = `${left}px`;
        selectionBox.current.style.top = `${top}px`;
        selectionBox.current.style.width = `${width}px`;
        selectionBox.current.style.height = `${height}px`;
        selectionBox.current.style.display = 'block';
    }, []);

    const handleMouseUp = useCallback((event: MouseEvent) => {
        if (!isSelecting.current || !startPos.current || !selectionBox.current) return;

        isSelecting.current = false;

        // Get selection rectangle
        const currentX = event.clientX;
        const currentY = event.clientY;

        const left = Math.min(startPos.current.x, currentX);
        const top = Math.min(startPos.current.y, currentY);
        const width = Math.abs(currentX - startPos.current.x);
        const height = Math.abs(currentY - startPos.current.y);

        // Only proceed if selection area is large enough
        if (width < 5 || height < 5) {
            cleanup();
            return;
        }

        // Create selection rectangle in screen coordinates
        const selectionRect = {
            x: left,
            y: top,
            width,
            height
        };

        // Get all nodes
        const allNodes = getNodes();

        // Find nodes that intersect with selection area
        const selectedNodes = allNodes.filter(node => {
            const nodeElement = document.querySelector(`[data-id="${node.id}"]`) as HTMLElement;
            if (!nodeElement) return false;

            const nodeRect = nodeElement.getBoundingClientRect();

            // More lenient intersection: check if any part of the node intersects with selection
            const intersects = !(
                nodeRect.right < selectionRect.x ||
                nodeRect.left > selectionRect.x + selectionRect.width ||
                nodeRect.bottom < selectionRect.y ||
                nodeRect.top > selectionRect.y + selectionRect.height
            );

            return intersects;
        });

        // Apply selection to nodes
        if (selectedNodes.length > 0) {
            // Add visual feedback by adding selected class to node elements
            selectedNodes.forEach(node => {
                const nodeElement = document.querySelector(`[data-id="${node.id}"]`) as HTMLElement;
                if (nodeElement) {
                    nodeElement.classList.add('selected');
                }
            });

            const nodeChanges = selectedNodes.map(node => ({
                id: node.id,
                type: 'select' as const,
                selected: true
            }));

            // Dispatch custom event for parent component to handle
            const customEvent = new CustomEvent('customSelection', {
                detail: { selectedNodes }
            });
            window.dispatchEvent(customEvent);
        }

        cleanup();
    }, [getNodes]);

    const cleanup = useCallback(() => {
        if (selectionBox.current) {
            document.body.removeChild(selectionBox.current);
            selectionBox.current = null;
        }
        startPos.current = null;
    }, []);

    useEffect(() => {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            cleanup();
        };
    }, [handleMouseMove, handleMouseUp, cleanup]);

    return (
        <div
            ref={selectionRef}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
            style={{ width: '100%', height: '100%' }}
        >
            {children}
        </div>
    );
};

export default CustomSelection;
