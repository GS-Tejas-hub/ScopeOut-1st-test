import React, { useState } from 'react';
import { Box, IconButton, Tooltip, Popover, Divider, Slider, Typography, ButtonBase, Menu, MenuItem, ListItemText, ListItemIcon } from '@mui/material';
import {
  MoreVert as MoreIcon,
  Visibility as EyeIcon,
  VisibilityOff as EyeOffIcon,
  Check as CheckIcon,
  KeyboardArrowDown,
  ContentCopy,
  ContentCut,
  ContentPaste,
  Delete,
  Comment,
  FolderOpen
} from '@mui/icons-material';

interface ShapeToolbarProps {
  isVisible: boolean;
  position: { x: number; y: number };
  // Stroke
  onLineStyleChange: (style: 'solid' | 'dashed' | 'none') => void;
  onStrokeWidthChange: (width: number) => void;
  onStrokeColorChange: (color: string) => void;
  // Colors
  onFillColorChange: (color: string) => void;
  // Toggles & actions
  onFillToggle: (filled: boolean) => void;
  onToggleVisibility: () => void;
  onMoreOptions: () => void;
  onCopy?: () => void;
  onCut?: () => void;
  onPaste?: () => void;
  onDelete?: () => void;
  onAddComment?: () => void;
  onWrapInSection?: () => void;
  onCopyLink?: () => void;
  onTextAlignChange?: (align: 'left' | 'center' | 'right') => void;
  onShapeTypeChange?: (type: string) => void;
  // Current state
  currentLineStyle: 'solid' | 'dashed' | 'none';
  currentStrokeWidth: number;
  currentStrokeColor: string;
  currentFillColor: string;
  isFilled: boolean;
  isShapeVisible?: boolean;
  currentTextAlign?: 'left' | 'center' | 'right';
  currentShapeType?: string;
}

const COLORS = [
  // row 1 (bold)
  '#000000', '#757575', '#FF9D42', '#FFC942', '#66D575', '#5AD8CC', '#3CADFF', '#874FFF', '#F849C1', '#FFFFFF',
  // row 2 (soft)
  '#B3B3B3', '#D9D9D9', '#FFE0C2', '#FFECBD', '#CDF4D2', '#C7F9F6', '#C2E5FF', '#DCCCFF', '#FFC2EC', 'gradient'
];

const ShapeToolbar: React.FC<ShapeToolbarProps> = ({
  isVisible,
  position,
  onLineStyleChange,
  onStrokeWidthChange,
  onStrokeColorChange,
  onFillColorChange,
  onFillToggle,
  onToggleVisibility,
  onMoreOptions,
  onCopy,
  onCut,
  onPaste,
  onDelete,
  onAddComment,
  onWrapInSection,
  onCopyLink,
  onTextAlignChange,
  onShapeTypeChange,
  currentLineStyle,
  currentStrokeWidth,
  currentStrokeColor,
  currentFillColor,
  isFilled,
  isShapeVisible = true,
  currentTextAlign = 'left',
  currentShapeType = 'rectangle'
}) => {
  const [colorAnchor, setColorAnchor] = useState<HTMLElement | null>(null);
  const [strokeAnchor, setStrokeAnchor] = useState<HTMLElement | null>(null);
  const [textAlignAnchor, setTextAlignAnchor] = useState<HTMLElement | null>(null);
  const [shapeTypeAnchor, setShapeTypeAnchor] = useState<HTMLElement | null>(null);
  const [moreOptionsAnchor, setMoreOptionsAnchor] = useState<HTMLElement | null>(null);
  const [fillTab, setFillTab] = useState<'fill' | 'none'>('fill');

  if (!isVisible) return null;

  return (
    <Box
      data-toolbar="true"
      sx={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -140%)',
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
    >
      {/* Fill color picker */}
      <Tooltip title="Fill color">
        <ButtonBase
          onClick={(e) => {
            e.stopPropagation();
            console.log('fill color clicked', e.currentTarget);
            setColorAnchor(e.currentTarget);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{
            display: 'flex',
            alignItems: 'center',
            borderRadius: '6px',
            p: 0.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              backgroundColor: '#F3F4F6',
              transform: 'scale(1.05)',
            }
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
          <KeyboardArrowDown
            fontSize="small"
            sx={{
              color: '#000',
              fontSize: 16,
              ml: 0.5,
              transform: colorAnchor ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </ButtonBase>
      </Tooltip>

      {/* Stroke/Border settings */}
      <Tooltip title="Border">
        <ButtonBase
          onClick={(e) => {
            e.stopPropagation();
            setStrokeAnchor(e.currentTarget);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{
            display: 'flex',
            alignItems: 'center',
            borderRadius: '6px',
            p: 0.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              backgroundColor: '#F3F4F6',
              transform: 'scale(1.05)',
            }
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <Box sx={{ width: 12, height: 1.25, bgcolor: '#000', borderRadius: 0.5 }} />
            <Box sx={{ width: 12, height: 1.50, bgcolor: '#000', borderRadius: 0.5 }} />
            <Box sx={{ width: 12, height: 1.75, bgcolor: '#000', borderRadius: 0.5 }} />
          </Box>
          <KeyboardArrowDown
            fontSize="small"
            sx={{
              color: '#000',
              fontSize: 16,
              ml: 0.5,
              transform: strokeAnchor ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </ButtonBase>
      </Tooltip>

      <Divider orientation='vertical' flexItem />

      {/* Copy */}
      <Tooltip title="Copy">
        <ButtonBase
          onClick={(e) => {
            e.stopPropagation();
            onCopy?.();
          }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{
            display: 'flex',
            alignItems: 'center',
            borderRadius: '6px',
            p: 0.5,
            transition: 'all 0.2s ease',
            '&:hover': {
              backgroundColor: '#F3F4F6',
              transform: 'scale(1.05)',
            }
          }}
        >
          <ContentCopy sx={{ color: '#000', fontSize: 16 }} />
        </ButtonBase>
      </Tooltip>

      {/* Visibility */}
      <Tooltip title={isShapeVisible ? "Hide" : "Show"}>
        <IconButton
          size="small"
          onClick={onToggleVisibility}
          sx={{
            width: 28,
            height: 28,
            borderRadius: '6px',
            color: '#000',
            '&:hover': {
              backgroundColor: '#F3F4F6',
              transform: 'scale(1.05)',
            }
          }}
        >
          {isShapeVisible ? <EyeIcon sx={{ fontSize: 18 }} /> : <EyeOffIcon sx={{ fontSize: 18 }} />}
        </IconButton>
      </Tooltip>

      <Divider orientation='vertical' flexItem />

      {/* More options */}
      <Tooltip title="More options">
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            setMoreOptionsAnchor(e.currentTarget);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          sx={{
            width: 28,
            height: 28,
            borderRadius: '6px',
            color: '#000',
            '&:hover': {
              backgroundColor: '#F3F4F6',
              transform: 'scale(1.05)',
            }
          }}
        >
          <MoreIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Tooltip>

      {/* Color popover */}
      <Popover
        open={Boolean(colorAnchor)}
        anchorEl={colorAnchor}
        onClose={() => setColorAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              p: '12px',
              borderRadius: '6px',
              width: '350px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0px 6px 24px 0px #6E6E6E1F',
              zIndex: 11001,
              overflow: 'visible',
              marginTop: '-20px',
              marginLeft: '-10px',
            }
          }
        } as any}
        onTransitionEnter={() => setFillTab(isFilled ? 'fill' : 'none')}
      >
        {/* Segmented control: Fill / No Fill */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 0.5 }}>
          <Box
            onClick={() => { setFillTab('fill'); onFillToggle(true); }}
            sx={{
              flex: 1,
              p: 0.5,
              mr: 0.5,
              textAlign: 'center',
              borderRadius: '20px',
              fontSize: 14,
              fontWeight: 700,
              color: fillTab === 'fill' ? '#fff' : '#666',
              bgcolor: fillTab === 'fill' ? '#2B776E' : '#F7F8F9',
              cursor: 'pointer'
            }}
          >
            Fill
          </Box>
          <Box
            onClick={() => { setFillTab('none'); onFillToggle(false); }}
            sx={{
              flex: 1,
              p: 0.5,
              ml: 0.5,
              textAlign: 'center',
              borderRadius: '20px',
              fontSize: 14,
              fontWeight: 700,
              color: fillTab === 'none' ? '#fff' : '#666',
              bgcolor: fillTab === 'none' ? '#2B776E' : '#F7F8F9',
              cursor: 'pointer'
            }}
          >
            No Fill
          </Box>
        </Box>
        <Divider sx={{ borderColor: 'rgba(0,0,0,0.08)' }} />

        {/* Palette grid */}
        <Box sx={{ mt: 1.5, display: 'grid', gridTemplateColumns: 'repeat(10, 27px)', gap: '7px' }}>
          {COLORS.map((c) => {
            const isSelected = isFilled && currentFillColor === c;
            const isWhite = c.toLowerCase() === '#f5f5f5' || c.toLowerCase() === '#ffffff';
            const isGradient = c === 'gradient';
            // Colors that need borders
            const colorsWithBorder = ['#616161', '#E38B39', '#DCAF3F', '#58B164', '#54BCB2', '#3595DA', '#603AB3', '#C13D98', '#D9D9D9'];
            const needsBorder = isWhite || colorsWithBorder.includes(c.toUpperCase());

            // Determine if color is dark or light for text color
            const isDarkColor = c === '#000000' || c === '#757575' || c === '#616161' || c === '#603AB3' || c === '#C13D98';
            const textColor = isDarkColor ? '#fff' : '#000';

            return (
              <Box
                key={c}
                onClick={() => { if (fillTab === 'fill') { onFillColorChange(c); onFillToggle(true); } }}
                sx={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  background: isGradient
                    ? 'linear-gradient(180.04deg, #FF0000 0.03%, #FEFFFE 48.96%, #00FFFF 99.97%)'
                    : c,
                  border: needsBorder ? '1px solid #dcdcdc' : '1px solid transparent',
                  cursor: fillTab === 'fill' ? 'pointer' : 'not-allowed',
                  position: 'relative',
                  opacity: fillTab === 'fill' ? 1 : 0.4,
                  '&:hover': {
                    transform: 'scale(1.1)',
                    zIndex: 1
                  }
                }}
              >
                {isSelected && (
                  <CheckIcon sx={{ position: 'absolute', top: 3, left: 3, fontSize: 16, color: isGradient ? '#000' : textColor }} />
                )}
              </Box>
            );
          })}
        </Box>
      </Popover>

      {/* Stroke popover */}
      <Popover
        open={Boolean(strokeAnchor)}
        anchorEl={strokeAnchor}
        onClose={() => setStrokeAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              p: '12px',
              borderRadius: '6px',
              width: '350px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0px 6px 24px 0px #6E6E6E1F',
              zIndex: 11001,
              overflow: 'visible',
              marginTop: '-20px',
              marginLeft: '-65px',
            }
          }
        } as any}
      >
        {/* Line Style Buttons */}
        <Box sx={{ display: 'flex', gap: 0.5, mb: 1.5 }}>
          {([{ label: 'Solid', value: 'solid' }, { label: 'Dashed', value: 'dashed' }, { label: 'None', value: 'none' }] as const).map(item => (
            <Box
              key={item.value}
              onClick={() => { onLineStyleChange(item.value); setStrokeAnchor(null); }}
              sx={{
                flex: 1,
                p: 0.5,
                mr: 0.5,
                textAlign: 'center',
                borderRadius: '20px',
                fontSize: 14,
                fontWeight: 700,
                color: currentLineStyle === item.value ? '#fff' : '#666',
                bgcolor: currentLineStyle === item.value ? '#2B776E' : '#F7F8F9',
                cursor: 'pointer',
              }}
            >{item.label}</Box>
          ))}
        </Box>

        <Divider sx={{ my: 1.5, borderColor: 'rgba(0,0,0,0.08)' }} />

        {/* Color Palette Grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(10, 27px)', gap: '7px' }}>
          {COLORS.map((c) => {
            const isSelected = currentStrokeColor === c;
            const isWhite = c.toLowerCase() === '#f5f5f5' || c.toLowerCase() === '#ffffff';
            const isGradient = c === 'gradient';
            // Only white and gradient colors get borders
            const needsBorder = isWhite || isGradient;

            return (
              <Box
                key={c}
                onClick={() => { onStrokeColorChange(c); setStrokeAnchor(null); }}
                sx={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '4px',
                  background: isGradient
                    ? 'linear-gradient(180.04deg, #FF0000 0.03%, #FEFFFE 48.96%, #00FFFF 99.97%)'
                    : c,
                  border: needsBorder ? '1px solid #dcdcdc' : '1px solid transparent',
                  cursor: 'pointer',
                  position: 'relative',
                  '&:hover': {
                    transform: 'scale(1.1)',
                    zIndex: 1
                  }
                }}
              >
                {isSelected && (
                  <CheckIcon sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: 12, color: isGradient ? '#000' : (isWhite ? '#000' : '#fff') }} />
                )}
              </Box>
            );
          })}
        </Box>
      </Popover>

      {/* More Options Menu */}
      <Menu
        open={Boolean(moreOptionsAnchor)}
        anchorEl={moreOptionsAnchor}
        onClose={() => setMoreOptionsAnchor(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: '8px',
              minWidth: 200,
              boxShadow: '0px 6px 24px rgba(110, 110, 110, 0.12)',
              border: '1px solid rgba(0,0,0,0.08)',
            }
          }
        }}
      >
        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onCopy?.();
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <ContentCopy sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Copy" />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2, fontStyle: 'italic' }}>
            ⌘C
          </Typography>
        </MenuItem>

        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onCut?.();
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <ContentCut sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Cut" />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2, fontStyle: 'italic' }}>
            ⌘X
          </Typography>
        </MenuItem>

        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onPaste?.();
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <ContentPaste sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Paste" />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2, fontStyle: 'italic' }}>
            ⌘V
          </Typography>
        </MenuItem>

        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onCopy?.(); // Using copy as duplicate for now
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <ContentCopy sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Duplicate" />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2, fontStyle: 'italic' }}>
            ⌘D
          </Typography>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onCopyLink?.();
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <ContentCopy sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Copy link to object" />
        </MenuItem>

        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onDelete?.();
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <Delete sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Delete" />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2, fontStyle: 'italic' }}>
            backspace
          </Typography>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onAddComment?.();
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <Comment sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Add comment" />
        </MenuItem>

        <MenuItem
          onClick={() => {
            setMoreOptionsAnchor(null);
            onWrapInSection?.();
          }}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <FolderOpen sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText primary="Wrap in a section" />
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ShapeToolbar;
