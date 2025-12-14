import React, { useState } from 'react';
import { Box, ButtonBase, Tooltip, Popover, Divider, IconButton, Menu, MenuItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { KeyboardArrowDown, Check, FormatBold, FormatUnderlined, MoreVert, Delete as DeleteIcon, ContentCopy, Link as LinkIcon } from '@mui/icons-material';

interface MindMapToolbarProps {
  isVisible: boolean;
  position: { x: number; y: number };
  currentFillColor: string;
  isBold: boolean;
  isUnderline: boolean;
  isStrikethrough: boolean;
  edgeStyle: 'solid' | 'dashed';
  onFillColorChange: (color: string) => void;
  onBoldToggle: () => void;
  onUnderlineToggle: () => void;
  onStrikethroughToggle: () => void;
  onEdgeStyleChange: (style: 'solid' | 'dashed') => void;
  onDelete?: () => void;
  onCopy?: () => void;
  onCut?: () => void;
  onPaste?: () => void;
  onDuplicate?: () => void;
  onCopyLink?: () => void;
  onAddComment?: () => void;
  onWrapInSection?: () => void;
}

const COLORS = [
  '#000000', '#757575', '#FF9D42', '#FFC942', '#66D575', '#5AD8CC', '#3CADFF', '#874FFF', '#F849C1', '#FFFFFF',
  '#B3B3B3', '#D9D9D9', '#FFE0C2', '#FFECBD', '#CDF4D2', '#C7F9F6', '#C2E5FF', '#DCCCFF', '#FFC2EC', 'gradient'
];

const MindMapToolbar: React.FC<MindMapToolbarProps> = ({
  isVisible,
  position,
  currentFillColor,
  isBold,
  isUnderline,
  isStrikethrough,
  edgeStyle,
  onFillColorChange,
  onBoldToggle,
  onUnderlineToggle,
  onStrikethroughToggle,
  onEdgeStyleChange,
  onDelete,
  onCopy,
  onCut,
  onPaste,
  onDuplicate,
  onCopyLink,
  onAddComment,
  onWrapInSection,
}) => {
  const [colorAnchor, setColorAnchor] = useState<HTMLElement | null>(null);
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);

  if (!isVisible) return null;

  return (
    <Box
      data-toolbar="true"
      sx={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -220%)', // a bit higher than ShapeToolbar to sit above top connector
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: '#FFFFFF',
        borderRadius: '10px',
        boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
        border: '1px solid rgba(0,0,0,0.08)',
        padding: '8px 12px',
        minWidth: 'fit-content',
        pointerEvents: 'auto',
        isolation: 'isolate'
      }}
      className="nodrag nopan"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Section 1: Fill color */}
      <Tooltip title="Background color">
        <ButtonBase
          onClick={(e) => {
            e.stopPropagation();
            setColorAnchor(e.currentTarget);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{
            display: 'flex',
            alignItems: 'center',
            borderRadius: '6px',
            p: 0.5,
            transition: 'all 0.2s ease',
            '&:hover': { backgroundColor: '#F3F4F6', transform: 'scale(1.05)' },
          }}
        >
          <Box
            sx={{
              width: 18,
              height: 18,
              background: currentFillColor === 'gradient'
                ? 'linear-gradient(180.04deg, #FF0000 0.03%, #FEFFFE 48.96%, #00FFFF 99.97%)'
                : currentFillColor,
              borderRadius: 1,
              border: (currentFillColor === '#FFFFFF' || currentFillColor === '#ffffff' || currentFillColor === 'white' || currentFillColor === 'transparent' || !currentFillColor) ? '1px solid #E0E0E0' : 'none',
            }}
          />
          <KeyboardArrowDown fontSize="small" sx={{ color: '#000', fontSize: 16, ml: 0.5, transform: colorAnchor ? 'rotate(180deg)' : 'rotate(0deg)' }} />
        </ButtonBase>
      </Tooltip>

      <Divider orientation='vertical' flexItem />

      {/* Section 2: Edge style (solid / dashed) */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Tooltip title="Solid edge">
          <ButtonBase
            onClick={(e) => { e.stopPropagation(); onEdgeStyleChange('solid'); }}
            onMouseDown={(e) => e.stopPropagation()}
            sx={{
              p: 0.5,
              borderRadius: '6px',
              // border: edgeStyle === 'solid' ? '1px solid #2B776E' : '1px solid transparent',
              backgroundColor: edgeStyle === 'solid' ? '#c8c1c171' : 'transparent',
              '&:hover': { backgroundColor: '#F3F4F6' },
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <line x1="2" y1="16" x2="16" y2="2" stroke="#000" strokeWidth="2" />
            </svg>
          </ButtonBase>
        </Tooltip>
        <Tooltip title="Dashed edge">
          <ButtonBase
            onClick={(e) => { e.stopPropagation(); onEdgeStyleChange('dashed'); }}
            onMouseDown={(e) => e.stopPropagation()}
            sx={{
              p: 0.5,
              borderRadius: '6px',
              // border: edgeStyle === 'dashed' ? '1px solid #2B776E' : '1px solid transparent',
              backgroundColor: edgeStyle === 'dashed' ? '#c8c1c171' : 'transparent',
              '&:hover': { backgroundColor: '#F3F4F6' },
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <line x1="2" y1="16" x2="16" y2="2" stroke="#000" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
          </ButtonBase>
        </Tooltip>
      </Box>

      <Divider orientation='vertical' flexItem />

      {/* Section 3: Bold + Strikethrough + Underline */}
      <Tooltip title="Bold">
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onBoldToggle(); }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{ width: 28, height: 28, borderRadius: '6px', color: isBold ? '#2B776E' : '#000', backgroundColor: isBold ? '#F3F4F6' : 'transparent', '&:hover': { backgroundColor: '#F3F4F6', transform: 'scale(1.05)' } }}
        >
          {/* <FormatBold sx={{ fontSize: 30, fontWeight: "light" }} /> */}
          <span style={{fontSize: "18px"}}>B</span>
        </IconButton>
      </Tooltip>
      {/* Strikethrough (T with line) */}
      <Tooltip title="Strikethrough">
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onStrikethroughToggle(); }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{ width: 28, height: 28, borderRadius: '6px', color: isStrikethrough ? '#2B776E' : '#000', backgroundColor: isStrikethrough ? '#F3F4F6' : 'transparent', '&:hover': { backgroundColor: '#F3F4F6', transform: 'scale(1.05)' } }}
        >
          <svg width="18" height="30" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <text x="9" y="16" textAnchor="middle" fontSize="18" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="400" fill="currentColor">T</text>
            <line x1="1" y1="9" x2="18" y2="9" stroke="currentColor" strokeWidth="1" />
          </svg>
        </IconButton>
      </Tooltip>
      <Tooltip title="Underline">
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onUnderlineToggle(); }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{ width: 28, height: 28, borderRadius: '6px', color: isUnderline ? '#2B776E' : '#000', backgroundColor: isUnderline ? '#F3F4F6' : 'transparent', '&:hover': { backgroundColor: '#F3F4F6', transform: 'scale(1.05)' } }}
        >
          <FormatUnderlined sx={{ fontSize: 20 }} />
        </IconButton>
      </Tooltip>

      {/* Link icon (UI only) */}
      <Tooltip title="Link">
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); /* UI only */ }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{ width: 28, height: 28, borderRadius: '6px', color: '#000', '&:hover': { backgroundColor: '#F3F4F6', transform: 'scale(1.05)' } }}
        >
          <LinkIcon sx={{ fontSize: 22, rotate: '135deg' }} />
        </IconButton>
      </Tooltip>

      <Divider orientation='vertical' flexItem />

      {/* Section 3: More menu */}
      <Tooltip title="More options">
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const clientX = rect.left + rect.width / 2;
            const clientY = rect.bottom + 4; // slightly below the button
            window.dispatchEvent(new CustomEvent('openCanvasContextMenu', { detail: { clientX, clientY } }));
          }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{ width: 28, height: 28, borderRadius: '6px', color: '#000', '&:hover': { backgroundColor: '#F3F4F6', transform: 'scale(1.05)' } }}
        >
          <MoreVert sx={{ fontSize: 18 }} />
        </IconButton>
      </Tooltip>

      {/* Color popover */}
      <Popover
        open={Boolean(colorAnchor)}
        anchorEl={colorAnchor}
        onClose={() => setColorAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: '12px', borderRadius: '6px', width: '350px', backgroundColor: '#FFFFFF', boxShadow: '0px 6px 24px 0px #6E6E6E1F', zIndex: 11001, overflow: 'visible', marginTop: '-20px', marginLeft: '-10px' } } } as any}
      >
        <Box sx={{ mt: 0.5, display: 'grid', gridTemplateColumns: 'repeat(10, 27px)', gap: '7px' }}>
          {COLORS.map((c) => {
            const isSelected = currentFillColor === c;
            const isWhite = c.toLowerCase() === '#f5f5f5' || c.toLowerCase() === '#ffffff';
            const isGradient = c === 'gradient';
            const needsBorder = isWhite || isGradient || c.toUpperCase() === '#D9D9D9';
            const isDarkColor = c === '#000000' || c === '#757575' || c === '#616161' || c === '#603AB3' || c === '#C13D98';
            const textColor = isDarkColor ? '#fff' : '#000';
            return (
              <Box
                key={c}
                onClick={() => { onFillColorChange(c); setColorAnchor(null); }}
                sx={{ width: '24px', height: '24px', borderRadius: '6px', background: isGradient ? 'linear-gradient(180.04deg, #FF0000 0.03%, #FEFFFE 48.96%, #00FFFF 99.97%)' : c, border: needsBorder ? '1px solid #dcdcdc' : '1px solid transparent', cursor: 'pointer', position: 'relative', '&:hover': { transform: 'scale(1.1)', zIndex: 1 } }}
              >
                {isSelected && (
                  <Check sx={{ position: 'absolute', top: 3, left: 3, fontSize: 16, color: isGradient ? '#000' : textColor }} />
                )}
              </Box>
            );
          })}
        </Box>
      </Popover>

      {/* More menu removed in favor of global canvas context menu trigger */}
      {/* Intentionally not rendering a local Menu here */}
    </Box>
  );
};

export default MindMapToolbar;
