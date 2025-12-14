import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Box } from '@mui/material';
import { useReactFlow } from '@xyflow/react';

interface GroupSelectionOverlayProps {
  selectedIds: string[];
  onApplyResize: (updates: Array<{ id: string; position: { x: number; y: number }; width: number; height: number }>) => void;
  onRectChange?: (rect: { left: number; top: number; width: number; height: number } | null) => void;
  onResizeStateChange?: (resizing: boolean) => void;
  overlayToolbar?: React.ReactNode;
  // Called when user right-clicks over the overlay so the canvas can open its context menu
  onOverlayContextMenu?: (clientX: number, clientY: number) => void;
}

// Utility to get union rect of selected node DOM elements
function getUnionRect(nodeEls: HTMLElement[]): DOMRect | null {
  if (nodeEls.length === 0) return null;
  const rects = nodeEls.map((el) => el.getBoundingClientRect());
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  const right = Math.max(...rects.map((r) => r.right));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  const width = Math.max(0, right - left);
  const height = Math.max(0, bottom - top);
  return new DOMRect(left, top, width, height);
}

const HANDLE_SIZE = 10;

const GroupSelectionOverlay: React.FC<GroupSelectionOverlayProps> = ({ selectedIds, onApplyResize, onRectChange, onResizeStateChange, overlayToolbar }) => {
  const { screenToFlowPosition, getViewport } = useReactFlow();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [resizeVisualRect, setResizeVisualRect] = useState<DOMRect | null>(null);
  const [ghostOffset, setGhostOffset] = useState<{ dx: number; dy: number } | null>(null);
  const [isMovingOverlay, setIsMovingOverlay] = useState(false);
  const [isAltGhost, setIsAltGhost] = useState(false);
  const [ghostRects, setGhostRects] = useState<Array<{ left: number; top: number; width: number; height: number }>>([]);

  // Recompute bounding rect periodically while visible to track panning/zoom/drag
  useEffect(() => {
    let raf = 0;
    let mounted = true;

    const compute = () => {
      // While resizing, drive the overlay from the visual rect to avoid jitter
      if (!resizeVisualRect) {
        const els: HTMLElement[] = [];
        selectedIds.forEach((id) => {
          const el = document.querySelector(`[data-id=\"${id}\"]`) as HTMLElement | null;
          if (el) els.push(el);
        });
        const r = getUnionRect(els);
        if (mounted) {
          setRect(r);
          try { onRectChange && onRectChange(r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null); } catch {}
        }
      }
      raf = requestAnimationFrame(compute);
    };

    raf = requestAnimationFrame(compute);
    return () => {
      mounted = false;
      if (raf) cancelAnimationFrame(raf);
    };
  }, [selectedIds, resizeVisualRect]);

  // Resize logic
  const resizingRef = useRef<{
    startRect: DOMRect;
    fixedCorner: { x: number; y: number };
    handle: 'nw' | 'ne' | 'sw' | 'se';
    nodes: Array<{
      id: string;
      center: { x: number; y: number };
      width: number;
      height: number;
    }>;
  } | null>(null);
  const rafResizeRef = useRef<{ id: number | null; lastUpdates: Array<{ id: string; position: { x: number; y: number }; width: number; height: number }> | null }>({ id: null, lastUpdates: null });

  const onHandleMouseDown = useCallback((e: React.MouseEvent, handle: 'nw' | 'ne' | 'sw' | 'se') => {
    if (!rect) return;
    // Only respond to left-click for resizing
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const els: HTMLElement[] = [];
    selectedIds.forEach((id) => {
      const el = document.querySelector(`[data-id="${id}"]`) as HTMLElement | null;
      if (el) els.push(el);
    });
    const startRect = getUnionRect(els);
    if (!startRect) return;
    // Initialize visual rect to keep opposite corner perfectly stable during resize
    setResizeVisualRect(new DOMRect(startRect.left, startRect.top, startRect.width, startRect.height));

    const nodes = els.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        id: el.getAttribute('data-id') as string,
        center: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
        width: r.width,
        height: r.height,
      };
    });

    // Opposite corner is fixed
    const corners = {
      nw: { x: startRect.right, y: startRect.bottom },
      ne: { x: startRect.left, y: startRect.bottom },
      sw: { x: startRect.right, y: startRect.top },
      se: { x: startRect.left, y: startRect.top },
    } as const;

    // Pixel-align fixed corner to reduce subpixel oscillation
    const fc = corners[handle];
    const fixedCorner = { x: Math.round(fc.x), y: Math.round(fc.y) };

    resizingRef.current = {
      startRect,
      fixedCorner,
      handle,
      nodes,
    };

    onResizeStateChange && onResizeStateChange(true);

    const onMove = (ev: MouseEvent) => {
      if (!resizingRef.current) return;
      ev.preventDefault();

      const { startRect, fixedCorner, nodes } = resizingRef.current;

      // The moving corner follows the mouse (pixel-aligned)
      const moving = { x: Math.round(ev.clientX), y: Math.round(ev.clientY) };

      // New group rect derived from fixed and moving corners
      // Compute rect from pixel-aligned corners and snap to whole pixels
      const left = Math.min(fixedCorner.x, moving.x);
      const top = Math.min(fixedCorner.y, moving.y);
      const right = Math.max(fixedCorner.x, moving.x);
      const bottom = Math.max(fixedCorner.y, moving.y);

      const leftI = Math.round(left);
      const topI = Math.round(top);
      const rightI = Math.round(right);
      const bottomI = Math.round(bottom);

      const newWidth = Math.max(10, rightI - leftI);
      const newHeight = Math.max(10, bottomI - topI);

      // Drive overlay from visual rect to keep fixed corner rock-solid
      setResizeVisualRect(new DOMRect(leftI, topI, newWidth, newHeight));

      const scaleX = newWidth / Math.max(1, startRect.width);
      const scaleY = newHeight / Math.max(1, startRect.height);

      const zoom = getViewport().zoom || 1;

      // If Shift is held, keep aspect ratio by using the larger scale
      const uniform = ev.shiftKey ? Math.max(scaleX, scaleY) : null;
      const sx = uniform ?? scaleX;
      const sy = uniform ?? scaleY;

      // Batch updates using center position (nodeOrigin is [0.5, 0.5])
      const updates = nodes.map((n) => {
        const v0 = { x: n.center.x - fixedCorner.x, y: n.center.y - fixedCorner.y };
        const cNew = { x: fixedCorner.x + v0.x * sx, y: fixedCorner.y + v0.y * sy };
        // Snap center and sizes to whole screen pixels to avoid subpixel jitter
        const cNewRounded = { x: Math.round(cNew.x), y: Math.round(cNew.y) };
        const wScreen = Math.max(1, Math.round(n.width * sx));
        const hScreen = Math.max(1, Math.round(n.height * sy));
        const centerFlow = screenToFlowPosition(cNewRounded);
        const wFlow = wScreen / zoom;
        const hFlow = hScreen / zoom;
        return { id: n.id, position: centerFlow, width: wFlow, height: hFlow };
      });

      // Coalesce updates to animation frames to avoid event-storm jitter
      rafResizeRef.current.lastUpdates = updates;
      if (rafResizeRef.current.id == null) {
        rafResizeRef.current.id = requestAnimationFrame(() => {
          if (rafResizeRef.current.lastUpdates) {
            onApplyResize(rafResizeRef.current.lastUpdates);
          }
          rafResizeRef.current.id = null;
          rafResizeRef.current.lastUpdates = null;
        });
      }
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('mouseup', onUp, true);
      resizingRef.current = null;
      setResizeVisualRect(null);
      // Flush any pending frame
      if (rafResizeRef.current.id != null) {
        cancelAnimationFrame(rafResizeRef.current.id);
        if (rafResizeRef.current.lastUpdates) {
          onApplyResize(rafResizeRef.current.lastUpdates);
        }
        rafResizeRef.current.id = null;
        rafResizeRef.current.lastUpdates = null;
      }
      onResizeStateChange && onResizeStateChange(false);
    };

    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('mouseup', onUp, true);
  }, [rect, selectedIds, onApplyResize, screenToFlowPosition, getViewport]);

  const effectiveRect = resizeVisualRect || rect;
  if (!effectiveRect || selectedIds.length < 2) return null;

  // Render overlay in screen coordinates (fixed), positioned by DOM rect
  return (
    <Box
      ref={overlayRef}
      sx={{
        position: 'fixed',
        left: effectiveRect.left,
        top: effectiveRect.top,
        width: effectiveRect.width,
        height: effectiveRect.height,
        border: isMovingOverlay ? 'none' : '2px solid #5DCCBF',
        borderRadius: '8px',
        boxSizing: 'border-box',
        pointerEvents: 'auto',
        cursor: 'move',
        zIndex: 1200,
        transform: ghostOffset ? `translate(${ghostOffset.dx}px, ${ghostOffset.dy}px)` : 'none',
      }}
      onContextMenu={(e) => {
        // Forward right-clicks to the canvas so the standard context menu appears
        e.preventDefault();
        e.stopPropagation();
        try { onOverlayContextMenu && onOverlayContextMenu(e.clientX, e.clientY); } catch {}
      }}
      onMouseDown={(e) => {
        // Only respond to left-click for moving the overlay
        if (e.button !== 0) return;
        const target = e.target as HTMLElement;
        if (target.closest('[data-group-resize-handle]')) return;
        if (target.closest('[data-combined-toolbar]')) return;
        const altDuplicate = !!e.altKey;
        const initialAlt = altDuplicate;

        e.preventDefault();
        e.stopPropagation();

        const els: HTMLElement[] = [];
        selectedIds.forEach((id) => {
          const el = document.querySelector(`[data-id=\"${id}\"]`) as HTMLElement | null;
          if (el) els.push(el);
        });
        if (els.length === 0) return;

        // Reset any prior ghost offset and initialize ghost state if Alt is held
        if (altDuplicate) setGhostOffset({ dx: 0, dy: 0 });
        setIsAltGhost(altDuplicate);
        if (altDuplicate) {
          const union = effectiveRect || rect;
          if (union) {
            const rects = els.map((el) => {
              const r = el.getBoundingClientRect();
              return { left: r.left - union.left, top: r.top - union.top, width: r.width, height: r.height };
            });
            setGhostRects(rects);
          }
        }
        setIsMovingOverlay(true);
        onResizeStateChange && onResizeStateChange(true);

        try {
          window.dispatchEvent(new CustomEvent('groupDragStart', { detail: { ids: selectedIds, altDuplicate } }));
        } catch {}

        const start = { x: e.clientX, y: e.clientY };
        const zoom = getViewport().zoom || 1;
        const startFlow = screenToFlowPosition(start);
        const centers = els.map((el) => {
          const r = el.getBoundingClientRect();
          const id = el.getAttribute('data-id') as string;
          return { id, cx: r.left + r.width / 2, cy: r.top + r.height / 2, wf: r.width / zoom, hf: r.height / zoom };
        });
        // Prepare original position updates (no delta) to revert any early movement if Alt toggled mid-drag
        const originalUpdates = centers.map((c) => {
          const centerFlow0 = screenToFlowPosition({ x: c.cx, y: c.cy });
          return { id: c.id, position: centerFlow0, width: c.wf, height: c.hf };
        });

        const onMove = (ev: MouseEvent) => {
          ev.preventDefault();
          const dx = ev.clientX - start.x;
          const dy = ev.clientY - start.y;
          // If Alt was held from the start OR currently held, never move originals
          if (initialAlt || (ev as MouseEvent).altKey || isAltGhost) {
            // If we just toggled Alt during drag, ensure originals snap back
            if (!initialAlt && (ev as MouseEvent).altKey && !isAltGhost) {
              if (originalUpdates.length) {
                onApplyResize(originalUpdates);
              }
              // Capture rects lazily if needed
              const union = (resizeVisualRect || rect);
              if (union) {
                const newEls: HTMLElement[] = [];
                selectedIds.forEach((sid) => {
                  const el = document.querySelector(`[data-id=\"${sid}\"]`) as HTMLElement | null;
                  if (el) newEls.push(el);
                });
                const rects = newEls.map((el) => {
                  const r = el.getBoundingClientRect();
                  return { left: r.left - union.left, top: r.top - union.top, width: r.width, height: r.height };
                });
                setGhostRects(rects);
              }
              setIsAltGhost(true);
            }
            setGhostOffset({ dx, dy });
            return;
          }
          const updates = centers.map((c) => {
            const centerFlow = screenToFlowPosition({ x: c.cx + dx, y: c.cy + dy });
            return { id: c.id, position: centerFlow, width: c.wf, height: c.hf };
          });
          onApplyResize(updates);
        };

        const onUp = (ev: MouseEvent) => {
          document.removeEventListener('mousemove', onMove, true);
          document.removeEventListener('mouseup', onUp, true);
          try {
            const endScreen = { x: ev.clientX, y: ev.clientY };
            const endFlow = screenToFlowPosition(endScreen);
            const dxFlow = endFlow.x - startFlow.x;
            const dyFlow = endFlow.y - startFlow.y;
            const useAlt = isAltGhost || (ev as MouseEvent).altKey || false;
            window.dispatchEvent(new CustomEvent('groupDragEnd', { detail: { ids: selectedIds, altDuplicate: useAlt, dxScreen: endScreen.x - start.x, dyScreen: endScreen.y - start.y, dxFlow, dyFlow } }));
          } catch {}
          setGhostOffset(null);
          setIsAltGhost(false);
          setGhostRects([]);
          setIsMovingOverlay(false);
          onResizeStateChange && onResizeStateChange(false);
        };

        document.addEventListener('mousemove', onMove, true);
        document.addEventListener('mouseup', onUp, true);
      }}
    >
      {/* Toolbar attached above the border */}
      {overlayToolbar && (
        <Box sx={{ position: 'absolute', left: '50%', top: -72, transform: 'translateX(-50%)', pointerEvents: 'auto', zIndex: 2000 }}>
          {overlayToolbar}
        </Box>
      )}

      {/* Alt/Option ghost silhouettes for selected sticky notes */}
      {isMovingOverlay && isAltGhost && ghostRects.length > 0 && (
        <>
          {ghostRects.map((g, idx) => (
            <Box
              key={idx}
              sx={{
                position: 'absolute',
                left: g.left,
                top: g.top,
                width: g.width,
                height: g.height,
                border: '2px dotted #5DCCBF',
                borderRadius: 1,
                backgroundColor: 'rgba(255,255,255,0.6)',
                boxShadow: '0 2px 8px rgba(93,204,191,0.2)',
                pointerEvents: 'none',
              }}
            />
          ))}
        </>
      )}

      {/* Corner resize handles */}
      {!isMovingOverlay && (['nw', 'ne', 'sw', 'se'] as const).map((h) => {
        const style: React.CSSProperties = {
          position: 'absolute',
          width: HANDLE_SIZE,
          height: HANDLE_SIZE,
          background: '#ffffff',
          border: '2px solid #5DCCBF',
          borderRadius: 2,
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          cursor:
            h === 'nw' ? 'nw-resize' : h === 'ne' ? 'ne-resize' : h === 'sw' ? 'sw-resize' : 'se-resize',
          pointerEvents: 'auto',
        };
        if (h === 'nw') Object.assign(style, { left: -HANDLE_SIZE / 2, top: -HANDLE_SIZE / 2 });
        if (h === 'ne') Object.assign(style, { right: -HANDLE_SIZE / 2, top: -HANDLE_SIZE / 2 });
        if (h === 'sw') Object.assign(style, { left: -HANDLE_SIZE / 2, bottom: -HANDLE_SIZE / 2 });
        if (h === 'se') Object.assign(style, { right: -HANDLE_SIZE / 2, bottom: -HANDLE_SIZE / 2 });

        return (
          <div
            key={h}
            data-group-resize-handle={h}
            style={style}
            onMouseDown={(e) => onHandleMouseDown(e as any, h)}
          />
        );
      })}
    </Box>
  );
};

export default GroupSelectionOverlay;
