import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
  Popover,
  Button,
} from '@mui/material';
import {
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  StrikethroughS,
  FormatColorText,
  Highlight,
  FormatListBulleted,
  FormatListNumbered,
  FormatAlignLeft,
  FormatAlignCenter,
  FormatAlignRight,
  Undo,
  Redo,
  Download,
  PictureAsPdf,
  Description,
  ArrowDropDown,
} from '@mui/icons-material';
import { Editor } from '@tiptap/react';
import { SketchPicker } from 'react-color';

interface DocToolbarProps {
  editor: Editor | null;
  onExportPDF?: () => void;
  onExportDOCX?: () => void;
}

const DocToolbar: React.FC<DocToolbarProps> = ({
  editor,
  onExportPDF,
  onExportDOCX,
}) => {
  const [textColorAnchor, setTextColorAnchor] = useState<HTMLElement | null>(null);
  const [highlightAnchor, setHighlightAnchor] = useState<HTMLElement | null>(null);
  const [headingMenuAnchor, setHeadingMenuAnchor] = useState<HTMLElement | null>(null);
  const [downloadMenuAnchor, setDownloadMenuAnchor] = useState<HTMLElement | null>(null);
  const [textColor, setTextColor] = useState('#000000');
  const [highlightColor, setHighlightColor] = useState('#FFFF00');

  if (!editor) return null;

  const handleTextColorChange = (color: string) => {
    editor.chain().focus().setColor(color).run();
    setTextColor(color);
    setTextColorAnchor(null);
  };

  const handleHighlightChange = (color: string) => {
    editor.chain().focus().toggleHighlight({ color }).run();
    setHighlightColor(color);
    setHighlightAnchor(null);
  };

  // Ordered to more closely match a traditional doc editor toolbar
  const toolbarItems = [
    {
      type: 'heading-dropdown',
      tooltip: 'Headings',
      onClick: (e: React.MouseEvent<HTMLElement>) => setHeadingMenuAnchor(e.currentTarget),
      isActive: editor.isActive('heading'),
      getLabel: () => {
        if (editor.isActive('heading', { level: 1 })) return 'Heading 1';
        if (editor.isActive('heading', { level: 2 })) return 'Heading 2';
        if (editor.isActive('heading', { level: 3 })) return 'Heading 3';
        if (editor.isActive('heading', { level: 4 })) return 'Heading 4';
        return 'Paragraph';
      },
    },
    {
      type: 'divider',
    },
    {
      icon: <FormatBold />,
      tooltip: 'Bold (Ctrl+B)',
      onClick: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive('bold'),
    },
    {
      icon: <FormatItalic />,
      tooltip: 'Italic (Ctrl+I)',
      onClick: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive('italic'),
    },
    {
      icon: <FormatUnderlined />,
      tooltip: 'Underline (Ctrl+U)',
      onClick: () => editor.chain().focus().toggleUnderline().run(),
      isActive: editor.isActive('underline'),
    },
    {
      icon: <StrikethroughS />,
      tooltip: 'Strikethrough',
      onClick: () => editor.chain().focus().toggleStrike().run(),
      isActive: editor.isActive('strike'),
    },
    {
      type: 'divider',
    },
    {
      icon: <FormatColorText />,
      tooltip: 'Text Color',
      onClick: (e: React.MouseEvent<HTMLElement>) => setTextColorAnchor(e.currentTarget),
      isActive: false,
    },
    {
      icon: <Highlight />,
      tooltip: 'Highlight',
      onClick: (e: React.MouseEvent<HTMLElement>) => setHighlightAnchor(e.currentTarget),
      isActive: editor.isActive('highlight'),
    },
    {
      type: 'divider',
    },
    {
      icon: <FormatListBulleted />,
      tooltip: 'Bullet List',
      onClick: () => editor.chain().focus().toggleBulletList().run(),
      isActive: editor.isActive('bulletList'),
    },
    {
      icon: <FormatListNumbered />,
      tooltip: 'Numbered List',
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: editor.isActive('orderedList'),
    },
    {
      type: 'divider',
    },
    {
      icon: <FormatAlignLeft />,
      tooltip: 'Align Left',
      onClick: () => editor.chain().focus().setTextAlign('left').run(),
      isActive: editor.isActive({ textAlign: 'left' }),
    },
    {
      icon: <FormatAlignCenter />,
      tooltip: 'Align Center',
      onClick: () => editor.chain().focus().setTextAlign('center').run(),
      isActive: editor.isActive({ textAlign: 'center' }),
    },
    {
      icon: <FormatAlignRight />,
      tooltip: 'Align Right',
      onClick: () => editor.chain().focus().setTextAlign('right').run(),
      isActive: editor.isActive({ textAlign: 'right' }),
    },
    {
      type: 'divider',
    },
    {
      icon: <Undo />,
      tooltip: 'Undo (Ctrl+Z)',
      onClick: () => editor.chain().focus().undo().run(),
      isActive: false,
      disabled: !editor.can().undo(),
    },
    {
      icon: <Redo />,
      tooltip: 'Redo (Shift+Ctrl+Z)',
      onClick: () => editor.chain().focus().redo().run(),
      isActive: false,
      disabled: !editor.can().redo(),
    },
    {
      type: 'divider',
    },
    {
      icon: <Download />,
      tooltip: 'Download',
      onClick: (e: React.MouseEvent<HTMLElement>) => setDownloadMenuAnchor(e.currentTarget),
      isActive: false,
    },
  ];

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          padding: '6px 8px',
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15), 0 2px 4px rgba(0, 0, 0, 0.1)',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          backdropFilter: 'blur(10px)',
        }}
      >
        {toolbarItems.map((item, index) => {
          if (item.type === 'divider') {
            return <Divider key={`divider-${index}`} orientation="vertical" flexItem sx={{ mx: 0.5 }} />;
          }

          if (item.type === 'heading-dropdown') {
            const label = item.getLabel ? item.getLabel() : 'Paragraph';
            return (
              <Tooltip key={index} title={item.tooltip} arrow>
                <Button
                  size="small"
                  onClick={item.onClick}
                  endIcon={<ArrowDropDown />}
                  sx={{
                    color: item.isActive ? '#2B776E' : '#4a4a4a',
                    backgroundColor: item.isActive ? 'rgba(43, 119, 110, 0.1)' : 'transparent',
                    '&:hover': {
                      backgroundColor: item.isActive
                        ? 'rgba(43, 119, 110, 0.15)'
                        : 'rgba(0, 0, 0, 0.05)',
                      color: item.isActive ? '#2B776E' : '#1a1a1a',
                    },
                    padding: '6px 12px',
                    transition: 'all 0.15s ease',
                    borderRadius: '6px',
                    textTransform: 'none',
                    fontSize: '13px',
                    fontWeight: item.isActive ? 600 : 400,
                    minWidth: 'auto',
                  }}
                >
                  {label}
                </Button>
              </Tooltip>
            );
          }

          return (
            <Tooltip key={index} title={item.tooltip} arrow>
              <span>
                <IconButton
                  size="small"
                  onClick={item.onClick}
                  disabled={item.disabled}
                  sx={{
                    color: item.isActive ? '#2B776E' : '#4a4a4a',
                    backgroundColor: item.isActive ? 'rgba(43, 119, 110, 0.1)' : 'transparent',
                    '&:hover': {
                      backgroundColor: item.isActive
                        ? 'rgba(43, 119, 110, 0.15)'
                        : 'rgba(0, 0, 0, 0.05)',
                      color: item.isActive ? '#2B776E' : '#1a1a1a',
                    },
                    padding: '6px 8px',
                    transition: 'all 0.15s ease',
                    borderRadius: '6px',
                  }}
                >
                  {item.icon}
                </IconButton>
              </span>
            </Tooltip>
          );
        })}
      </Box>

      {/* Text Color Picker */}
      <Popover
        open={Boolean(textColorAnchor)}
        anchorEl={textColorAnchor}
        onClose={() => setTextColorAnchor(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Box sx={{ p: 1 }}>
          <SketchPicker
            color={textColor}
            onChangeComplete={(color) => handleTextColorChange(color.hex)}
            disableAlpha
          />
        </Box>
      </Popover>

      {/* Highlight Color Picker */}
      <Popover
        open={Boolean(highlightAnchor)}
        anchorEl={highlightAnchor}
        onClose={() => setHighlightAnchor(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Box sx={{ p: 1 }}>
          <SketchPicker
            color={highlightColor}
            onChangeComplete={(color) => handleHighlightChange(color.hex)}
            disableAlpha
          />
        </Box>
      </Popover>

      {/* Heading Menu */}
      <Menu
        anchorEl={headingMenuAnchor}
        open={Boolean(headingMenuAnchor)}
        onClose={() => setHeadingMenuAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            editor.chain().focus().toggleHeading({ level: 1 }).run();
            setHeadingMenuAnchor(null);
          }}
        >
          Heading 1
        </MenuItem>
        <MenuItem
          onClick={() => {
            editor.chain().focus().toggleHeading({ level: 2 }).run();
            setHeadingMenuAnchor(null);
          }}
        >
          Heading 2
        </MenuItem>
        <MenuItem
          onClick={() => {
            editor.chain().focus().toggleHeading({ level: 3 }).run();
            setHeadingMenuAnchor(null);
          }}
        >
          Heading 3
        </MenuItem>
        <MenuItem
          onClick={() => {
            editor.chain().focus().toggleHeading({ level: 4 }).run();
            setHeadingMenuAnchor(null);
          }}
        >
          Heading 4
        </MenuItem>
        <MenuItem
          onClick={() => {
            editor.chain().focus().setParagraph().run();
            setHeadingMenuAnchor(null);
          }}
        >
          Paragraph
        </MenuItem>
      </Menu>

      {/* Download Menu */}
      <Menu
        anchorEl={downloadMenuAnchor}
        open={Boolean(downloadMenuAnchor)}
        onClose={() => setDownloadMenuAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            onExportPDF?.();
            setDownloadMenuAnchor(null);
          }}
        >
          <PictureAsPdf sx={{ mr: 1, fontSize: 20 }} />
          Export as PDF
        </MenuItem>
        <MenuItem
          onClick={() => {
            onExportDOCX?.();
            setDownloadMenuAnchor(null);
          }}
        >
          <Description sx={{ mr: 1, fontSize: 20 }} />
          Export as DOCX
        </MenuItem>
      </Menu>
    </>
  );
};

export default DocToolbar;

