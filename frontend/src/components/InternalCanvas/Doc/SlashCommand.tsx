import React, { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import { Editor } from '@tiptap/react';

interface SlashCommandItem {
  title: string;
  description: string;
  icon?: string;
  command: () => void;
}

interface SlashCommandProps {
  editor: Editor;
  items: SlashCommandItem[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export const SlashCommand: React.FC<SlashCommandProps> = ({ 
  editor, 
  items, 
  selectedIndex,
  onSelect 
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        onSelect(selectedIndex > 0 ? selectedIndex - 1 : items.length - 1);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        onSelect(selectedIndex < items.length - 1 ? selectedIndex + 1 : 0);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        items[selectedIndex]?.command();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, items, editor, onSelect]);

  // Scroll selected item into view
  useEffect(() => {
    if (menuRef.current && selectedIndex >= 0) {
      const selectedElement = menuRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedIndex]);

  return (
    <Box
      ref={menuRef}
      sx={{
        position: 'absolute',
        zIndex: 50,
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        border: '1px solid #e0e0e0',
        maxHeight: '300px',
        overflowY: 'auto',
        minWidth: '280px',
        padding: '4px',
      }}
    >
      {items.map((item, index) => (
        <Box
          key={index}
          onClick={() => item.command()}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '8px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
            backgroundColor: index === selectedIndex ? '#f5f5f5' : 'transparent',
            '&:hover': {
              backgroundColor: '#f5f5f5',
            },
          }}
        >
          <Box
            sx={{
              width: '32px',
              height: '32px',
              borderRadius: '4px',
              backgroundColor: '#f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
            }}
          >
            {item.icon || '📄'}
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              sx={{
                fontSize: '14px',
                fontWeight: 500,
                color: '#333',
                marginBottom: '2px',
              }}
            >
              {item.title}
            </Typography>
            <Typography
              sx={{
                fontSize: '12px',
                color: '#666',
              }}
            >
              {item.description}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
};

