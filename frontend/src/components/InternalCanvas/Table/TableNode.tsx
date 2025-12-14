import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box } from '@mui/material';
import { Handle, Position, NodeProps, useReactFlow } from '@xyflow/react';
import Table from './Table';
import { TableNodeData, Column, TableRow } from './types';
import { createDefaultColumn, createDefaultRow } from './utils';

interface TableNodeProps extends NodeProps {
  data: TableNodeData & {
    onDataChange?: (data: TableNodeData) => void;
  };
  selected?: boolean;
}

const TableNode: React.FC<TableNodeProps> = ({ data, selected, id }) => {
  const { updateNodeData } = useReactFlow();
  const [columns, setColumns] = useState<Column[]>(data.columns || []);
  const [rows, setRows] = useState<TableRow[]>(data.rows || []);
  const [isResizing, setIsResizing] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);
  const resizeRef = useRef<{ startX: number; startY: number; startWidth: number; startHeight: number } | null>(null);

  // Initialize with default columns and rows if empty
  useEffect(() => {
    if (columns.length === 0 && data.columns?.length === 0) {
      const defaultColumns: Column[] = [
        createDefaultColumn('text', 'Title'),
        createDefaultColumn('text', 'Description'),
      ];
      setColumns(defaultColumns);
      
      // Create default rows
      const defaultRows: TableRow[] = [
        createDefaultRow(defaultColumns),
        createDefaultRow(defaultColumns),
        createDefaultRow(defaultColumns),
        createDefaultRow(defaultColumns),
      ];
      setRows(defaultRows);

      // Save initial state
      updateNodeData(id, {
        ...data,
        columns: defaultColumns,
        rows: defaultRows,
        width: data.width || 600,
        height: data.height || 400,
      });
      } else if (data.columns && data.columns.length > 0 && columns.length === 0) {
      setColumns(data.columns);
    }
    if (data.rows && data.rows.length > 0 && rows.length === 0) {
      setRows(data.rows);
    }
  }, [id, updateNodeData, data, columns.length, rows.length]);

  const handleColumnsChange = useCallback((newColumns: Column[]) => {
    setColumns(newColumns);
    updateNodeData(id, {
      ...data,
      columns: newColumns,
      rows,
    });
  }, [id, data, rows, updateNodeData]);

  const handleRowsChange = useCallback((newRows: TableRow[]) => {
    setRows(newRows);
    updateNodeData(id, {
      ...data,
      columns,
      rows: newRows,
    });
  }, [id, data, columns, updateNodeData]);

  const handleOptionsChange = useCallback((columnId: string, options: string[]) => {
    const updatedColumns = columns.map((col) =>
      col.id === columnId ? { ...col, options } : col
    );
    setColumns(updatedColumns);
    updateNodeData(id, {
      ...data,
      columns: updatedColumns,
      rows,
    });
  }, [id, data, columns, rows, updateNodeData]);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    if (!selected) return;
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWidth: data.width || 600,
      startHeight: data.height || 400,
    };
  }, [selected, data.width, data.height]);

  const handleResizeMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !resizeRef.current) return;
    
    const deltaX = e.clientX - resizeRef.current.startX;
    const deltaY = e.clientY - resizeRef.current.startY;
    
    const newWidth = Math.max(400, resizeRef.current.startWidth + deltaX);
    const newHeight = Math.max(300, resizeRef.current.startHeight + deltaY);
    
    updateNodeData(id, {
      ...data,
      width: newWidth,
      height: newHeight,
    });
  }, [isResizing, id, data, updateNodeData]);

  const handleResizeEnd = useCallback(() => {
    setIsResizing(false);
    resizeRef.current = null;
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
      };
    }
  }, [isResizing, handleResizeMove, handleResizeEnd]);

  const width = data.width || 600;
  const height = data.height || 400;

  return (
    <>
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />

      <Box
        ref={nodeRef}
        className="nodrag"
        sx={{
          width: `${width}px`,
          minHeight: `${height}px`,
          border: selected ? '2px solid #2B776E' : '1px solid #e4e4e4',
          borderRadius: '8px',
          padding: 0,
          backgroundColor: 'transparent',
          transition: 'border 0.2s',
          position: 'relative',
        }}
      >
        <Table
          columns={columns}
          rows={rows}
          onColumnsChange={handleColumnsChange}
          onRowsChange={handleRowsChange}
          onOptionsChange={handleOptionsChange}
        />
        
        {/* Resize handles */}
        {selected && (
          <>
            {/* Corner handles */}
            {['nw', 'ne', 'sw', 'se'].map((handle) => {
              const position: Record<string, any> = {
                nw: { top: -6, left: -6 },
                ne: { top: -6, right: -6 },
                sw: { bottom: -6, left: -6 },
                se: { bottom: -6, right: -6 },
              };
              
              const cursor: Record<string, string> = {
                nw: 'nwse-resize',
                ne: 'nesw-resize',
                sw: 'nesw-resize',
                se: 'nwse-resize',
              };

              return (
                <Box
                  key={handle}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    handleResizeStart(e);
                  }}
                  className="nodrag"
                  sx={{
                    position: 'absolute',
                    width: 12,
                    height: 12,
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #2B776E',
                    borderRadius: '2px',
                    cursor: cursor[handle],
                    zIndex: 20,
                    ...position[handle],
                    '&:hover': {
                      backgroundColor: '#f0f0f0',
                    },
                  }}
                />
              );
            })}
          </>
        )}
      </Box>
    </>
  );
};

export default TableNode;

