import React, { useState, useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { Handle, Position, NodeProps } from '@xyflow/react';
import Table from './Table';
import { TableNodeData, Column, TableRow } from './types';
import { createDefaultColumn, createDefaultRow } from './utils';

interface TableNodeWrapperProps extends NodeProps {
  data: TableNodeData;
  selected?: boolean;
}

const TableNodeWrapper: React.FC<TableNodeWrapperProps> = ({ data, selected, id }) => {
  const [columns, setColumns] = useState<Column[]>(data.columns || []);
  const [rows, setRows] = useState<TableRow[]>(data.rows || []);
  const nodeRef = useRef<HTMLDivElement>(null);

  // Initialize with default columns and rows if empty
  useEffect(() => {
    if (columns.length === 0) {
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
    }
  }, []);

  const handleColumnsChange = (newColumns: Column[]) => {
    setColumns(newColumns);
    // Update node data
    if (data.onDataChange) {
      data.onDataChange({
        ...data,
        columns: newColumns,
        rows,
      });
    }
  };

  const handleRowsChange = (newRows: TableRow[]) => {
    setRows(newRows);
    // Update node data
    if (data.onDataChange) {
      data.onDataChange({
        ...data,
        columns,
        rows: newRows,
      });
    }
  };

  const handleOptionsChange = (columnId: string, options: string[]) => {
    const updatedColumns = columns.map((col) =>
      col.id === columnId ? { ...col, options } : col
    );
    setColumns(updatedColumns);
    if (data.onDataChange) {
      data.onDataChange({
        ...data,
        columns: updatedColumns,
        rows,
      });
    }
  };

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
          border: selected ? '2px solid #2B776E' : '1px solid transparent',
          borderRadius: '8px',
          padding: selected ? '1px' : '2px',
          backgroundColor: 'transparent',
          transition: 'border 0.2s',
        }}
      >
        <Table
          columns={columns}
          rows={rows}
          onColumnsChange={handleColumnsChange}
          onRowsChange={handleRowsChange}
          onOptionsChange={handleOptionsChange}
        />
      </Box>
    </>
  );
};

export default TableNodeWrapper;

