import React, { useState, useRef } from 'react';
import { Box, IconButton, TextField, Typography } from '@mui/material';
import { Add, Delete as DeleteIcon, DragIndicator } from '@mui/icons-material';
import { Column, COLUMN_TYPE_CONFIG } from './types';

interface TableHeaderProps {
  columns: Column[];
  onAddColumn: () => void;
  onUpdateColumnTitle: (columnId: string, title: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onResizeColumn: (columnId: string, width: number) => void;
  onColumnTypeClick?: (columnId: string) => void;
}

const TableHeader: React.FC<TableHeaderProps> = ({
  columns,
  onAddColumn,
  onUpdateColumnTitle,
  onDeleteColumn,
  onResizeColumn,
  onColumnTypeClick,
}) => {
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null);
  const [resizingColumnId, setResizingColumnId] = useState<string | null>(null);
  const resizeStartXRef = useRef<number>(0);
  const resizeStartWidthRef = useRef<number>(0);

  const handleResizeStart = (columnId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setResizingColumnId(columnId);
    resizeStartXRef.current = e.clientX;
    resizeStartWidthRef.current = columns.find((c) => c.id === columnId)?.width || 150;
  };

  const handleResizeMove = (e: MouseEvent) => {
    if (!resizingColumnId) return;
    const diff = e.clientX - resizeStartXRef.current;
    const newWidth = resizeStartWidthRef.current + diff;
    onResizeColumn(resizingColumnId, Math.max(80, newWidth));
  };

  const handleResizeEnd = () => {
    setResizingColumnId(null);
  };

  React.useEffect(() => {
    if (resizingColumnId) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
      };
    }
  }, [resizingColumnId]);

  return (
    <Box
      sx={{
        display: 'flex',
        backgroundColor: '#f5f5f5',
        borderBottom: '1px solid #e4e4e4',
        minHeight: '40px',
      }}
    >
      {/* Sno column */}
      <Box
        sx={{
          width: '60px',
          minWidth: '60px',
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          borderRight: '1px solid #e4e4e4',
          fontSize: '14px',
          fontWeight: 500,
          color: '#333',
        }}
      >
        <DragIndicator
          sx={{
            fontSize: '16px',
            color: '#999',
            cursor: 'grab',
          }}
        />
        Sno.
      </Box>

      {/* Data columns */}
      {columns.map((column) => (
        <Box
          key={column.id}
          data-column-id={column.id}
          sx={{
            width: `${column.width}px`,
            minWidth: `${column.width}px`,
            borderRight: '1px solid #e4e4e4',
            position: 'relative',
            '&:hover .resize-handle': {
              opacity: 1,
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px',
              gap: 0.5,
              minHeight: '40px',
            }}
          >
            {editingColumnId === column.id ? (
              <TextField
                value={column.title}
                onChange={(e) => onUpdateColumnTitle(column.id, e.target.value)}
                onBlur={() => setEditingColumnId(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setEditingColumnId(null);
                  }
                }}
                autoFocus
                size="small"
                variant="standard"
                sx={{
                  flex: 1,
                  '& .MuiInputBase-root': {
                    fontSize: '14px',
                    fontWeight: 500,
                  },
                  '& .MuiInput-underline:before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                    borderBottom: 'none',
                  },
                  '& .MuiInput-underline:after': {
                    borderBottom: 'none',
                  },
                }}
              />
            ) : (
              <>
                <Typography
                  onClick={() => setEditingColumnId(column.id)}
                  sx={{
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#333',
                    cursor: 'text',
                    flex: 1,
                    minWidth: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {column.title}
                </Typography>
                <Typography
                  onClick={() => onColumnTypeClick?.(column.id)}
                  sx={{
                    fontSize: '12px',
                    color: '#666',
                    cursor: 'pointer',
                    padding: '2px 4px',
                    minWidth: '24px',
                    textAlign: 'center',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.04)',
                    },
                  }}
                >
                  Aa
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => onDeleteColumn(column.id)}
                  sx={{
                    padding: '2px',
                    color: '#999',
                    '&:hover': {
                      backgroundColor: 'rgba(244, 67, 54, 0.1)',
                      color: '#f44336',
                    },
                  }}
                >
                  <DeleteIcon sx={{ fontSize: '16px' }} />
                </IconButton>
              </>
            )}
          </Box>
          <Box
            className="resize-handle"
            onMouseDown={(e) => handleResizeStart(column.id, e)}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: '4px',
              cursor: 'col-resize',
              opacity: 0,
              transition: 'opacity 0.2s',
              '&:hover': {
                backgroundColor: '#2B776E',
              },
            }}
          />
        </Box>
      ))}

      {/* Add column button */}
      <Box
        sx={{
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRight: '1px solid #e4e4e4',
          minWidth: '40px',
        }}
      >
        <IconButton
          size="small"
          onClick={onAddColumn}
          sx={{
            padding: '4px',
            color: '#666',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <Add fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
};

export default TableHeader;

