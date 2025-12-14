import React, { useState, useEffect, useCallback, memo, useRef } from 'react';
import { useDrop } from 'react-dnd';
import { useCanvasStore } from '../../store';
import { DragItem } from '../../types';
import { DraggableBlock } from './DraggableBlock';
import { BlockConnection } from './BlockConnection';
import { analyzeDesignProblem } from '../../lib/designProblemSolver';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField, Typography } from '@mui/material';
import { Add, AutoFixHigh, Close } from '@mui/icons-material';

const MemoizedDraggableBlock = memo(DraggableBlock);
const MemoizedBlockConnection = memo(BlockConnection);

export const Canvas: React.FC = memo(() => {
  const {
    blocks,
    selectedBlock,
    connectionState,
    updateBlockPosition,
    toggleSidebar,
    addBlock,
    selectBlock,
    zoomLevel
  } = useCanvasStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [scrollPosition, setScrollPosition] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [aiPrompt, setAIPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Memoize drop handler
  const dropRef = useRef<HTMLDivElement>(null);
  const [, drop] = useDrop(() => ({
    accept: 'block',
    drop: (item: DragItem, monitor) => {
      const containerRect = containerRef.current?.getBoundingClientRect();
      if (!containerRect) return;

      const offset = monitor.getClientOffset();
      if (!offset) return;

      const x = (offset.x - containerRect.left + (containerRef.current?.scrollLeft || 0)) / zoomLevel;
      const y = (offset.y - containerRect.top + (containerRef.current?.scrollTop || 0)) / zoomLevel;

      // Initialize with default data based on block type
      let initialData = {};
      if (item.type === 'interviewGenerator') {
        initialData = {
          overview: {
            objective: '',
            duration: '',
            participant: '',
            preparation: ''
          },
          sections: [
            {
              id: '1',
              title: 'Introduction',
              description: 'Build rapport and set context for the interview',
              questions: [
                { id: '1', content: 'Can you tell me a bit about yourself?', timeEstimate: '2m', notes: '' },
                { id: '2', content: 'What does a typical day look like for you?', timeEstimate: '3m', notes: '' }
              ],
              collapsed: false
            }
          ]
        };
      }

      addBlock({
        id: Math.random().toString(36).substr(2, 9),
        type: item.type,
        title: item.title,
        description: item.description,
        position: { x, y },
        data: initialData
      });
    }
  }), [zoomLevel, addBlock]);

  // Space bar pan handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isSpacePressed) {
        setIsSpacePressed(true);
        if (containerRef.current) {
          containerRef.current.style.cursor = 'grab';
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
        if (containerRef.current) {
          containerRef.current.style.cursor = 'default';
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isSpacePressed]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!isSpacePressed || e.button !== 0) return;

    setIsPanning(true);
    if (containerRef.current) {
      setPanStart({ x: e.clientX, y: e.clientY });
      setScrollPosition({
        x: containerRef.current.scrollLeft,
        y: containerRef.current.scrollTop
      });
    }
  }, [isSpacePressed]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      const deltaX = e.clientX - panStart.x;
      const deltaY = e.clientY - panStart.y;

      if (containerRef.current) {
        containerRef.current.scrollLeft = scrollPosition.x - deltaX;
        containerRef.current.scrollTop = scrollPosition.y - deltaY;
      }
    });
  }, [isPanning, panStart.x, panStart.y, scrollPosition.x, scrollPosition.y]);

  const handleMouseUp = useCallback(() => {
    if (isPanning) {
      setIsPanning(false);
      if (containerRef.current && isSpacePressed) {
        containerRef.current.style.cursor = 'grab';
      }
    }
  }, [isPanning, isSpacePressed]);

  const handleSolveWithAI = async () => {
    if (!aiPrompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const analysis = await analyzeDesignProblem(aiPrompt);

      // Create blocks based on the analysis
      analysis.recommended_blocks.forEach((blockConfig) => {
        addBlock({
          id: Math.random().toString(36).slice(2),
          type: blockConfig.type,
          title: blockConfig.title,
          description: blockConfig.description,
          position: blockConfig.position,
          data: blockConfig.data
        });
      });

      // Add connections between blocks
      analysis.connections.forEach(connection => {
        const sourceBlock = analysis.recommended_blocks[connection.from];
        const targetBlock = analysis.recommended_blocks[connection.to];
        if (sourceBlock && targetBlock) {
          const block = blocks.find(b => b.type === sourceBlock.type);
          if (block) {
            updateBlockPosition(block.id, block.position.x, block.position.y);
          }
        }
      });

      setShowAIDialog(false);
    } catch (error) {
      console.error('Error generating solution:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Box
      ref={containerRef}
      id="canvas-container"
      sx={{
        flex: 1,
        overflow: "auto",
        bgcolor: "grey.50",
        position: "relative",
        cursor: isPanning ? "grabbing" : isSpacePressed ? "grab" : "default",
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >

      {/* Toolbar */}
      <Box
        sx={{
          position: "fixed",
          top: 80, // Equivalent to top-20 (20 * 4px = 80px)
          right: 16, // Equivalent to right-4 (4 * 4px = 16px)
          display: "flex",
          flexDirection: "column",
          gap: 2,
          zIndex: 50,
        }}
      >
        <IconButton
          onClick={toggleSidebar}
          sx={{
            p: 2,
            bgcolor: "#22c55e",
            color: "white",
            borderRadius: 2,
            boxShadow: 2,
            transition: "background-color 0.3s",
            "&:hover": {
              bgcolor: "#22c55e",
            },
          }}
          title="Add Block"
        >
          <Add sx={{ width: 20, height: 20 }} />
        </IconButton>

        <IconButton
          onClick={() => setShowAIDialog(true)}
          sx={{
            p: 2,
            bgcolor: "#122620",
            color: "white",
            borderRadius: 2,
            boxShadow: 2,
            transition: "background-color 0.3s",
            "&:hover": {
              bgcolor: "#122620",
            },
          }}
          title="Solve with AI"
        >
          <AutoFixHigh sx={{ width: 20, height: 20 }} />
        </IconButton>
      </Box>

      {/* AI Dialog */}
      {showAIDialog && (
        <Dialog open={showAIDialog} onClose={() => setShowAIDialog(false)} fullWidth maxWidth="sm">
          <DialogTitle>
            <Box display="flex" alignItems="center" gap={1}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: "#122620",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 1,
                  fontFamily: "Space Grotesk, sans-serif",
                }}
              >
                <AutoFixHigh sx={{ color: "white", background: "#122620", width: 20, height: 20 }} />
              </Box>
              Solve with AI
            </Box>
            <IconButton
              onClick={() => setShowAIDialog(false)}
              sx={{
                position: "absolute",
                right: 16,
                top: 16,
              }}
            >
              <Close sx={{ fontWeight: 400 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent>
            <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", }}>
              Describe your design challenge or problem. Our AI will analyze it and create a comprehensive solution strategy using design thinking methodology.
            </Typography>
            <TextField
              value={aiPrompt}
              onChange={(e) => setAIPrompt(e.target.value)}
              placeholder="Example: Design a mobile app that helps people reduce their carbon footprint..."
              multiline
              rows={5}
              fullWidth
              margin="normal"
              sx={{ fontFamily: "Space Grotesk, sans-serif", }}
            />
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setShowAIDialog(false)} color="inherit" sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              onClick={handleSolveWithAI}
              disabled={!aiPrompt.trim() || isGenerating}
              variant="contained"
              sx={{ textTransform: "none", background: "#122620", borderRadius: "8px" }}
              startIcon={isGenerating ? <CircularProgress size={20} /> : <AutoFixHigh />}
            >
              {isGenerating ? "Generating..." : "Generate Solution"}
            </Button>
          </DialogActions>
        </Dialog>
      )}
      <Box
        ref={(node: any) => {
          drop(node);
          dropRef.current = node;
        }}
        sx={{
          position: "relative",
          width: "3000px",
          height: "3000px",
          transform: `scale(${zoomLevel})`,
          transformOrigin: "0 0",
        }}
      >
        {/* Grid Background */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: `
        linear-gradient(to right, rgba(55, 65, 81, 0.1) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(55, 65, 81, 0.1) 1px, transparent 1px)
      `,
            backgroundSize: "20px 20px",
          }}
        />

        {blocks.map((block) => (
          <React.Fragment key={block.id}>
            {block.connectedTo?.map((targetId) => {
              const targetBlock = blocks.find((b) => b.id === targetId);
              if (!targetBlock) return null;
              return (
                <MemoizedBlockConnection
                  key={`${block.id}-${targetId}`}
                  sourceBlock={block}
                  targetBlock={targetBlock}
                />
              );
            })}
            <MemoizedDraggableBlock
              block={block}
              isSelected={selectedBlock?.id === block.id}
              onSelect={() => selectBlock(block)}
              onPositionChange={(x, y) => updateBlockPosition(block.id, x, y)}
            />
          </React.Fragment>
        ))}

        {/* Active Connection Line */}
        {connectionState.isConnecting && connectionState.sourceBlock && (
          <MemoizedBlockConnection
            sourceBlock={connectionState.sourceBlock}
            targetBlock={connectionState.sourceBlock}
            isCreating
          />
        )}
      </Box>
    </Box>
  );
});

Canvas.displayName = 'Canvas';