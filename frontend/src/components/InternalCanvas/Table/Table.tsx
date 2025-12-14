import React, { useState } from 'react';
import { Box, IconButton, Button } from '@mui/material';
import { Add, Download, Visibility, MoreVert, Delete as DeleteIcon } from '@mui/icons-material';
import { Column, TableRow, ColumnType } from './types';
import TableHeader from './TableHeader';
import TableRowComponent from './TableRow';
import ColumnTypeMenu from './ColumnTypeMenu';
import { createDefaultRow, updateRowData, updateColumnWidth, createDefaultColumn } from './utils';

interface TableProps {
  columns: Column[];
  rows: TableRow[];
  onColumnsChange: (columns: Column[]) => void;
  onRowsChange: (rows: TableRow[]) => void;
  onOptionsChange?: (columnId: string, options: string[]) => void;
}

const Table: React.FC<TableProps> = ({
  columns,
  rows,
  onColumnsChange,
  onRowsChange,
  onOptionsChange,
}) => {
  const [columnTypeMenuAnchor, setColumnTypeMenuAnchor] = useState<HTMLElement | null>(null);
  const [newColumnTarget, setNewColumnTarget] = useState<number | null>(null);
  const [columnTypeMenuColumnId, setColumnTypeMenuColumnId] = useState<string | null>(null);

  const handleAddColumn = (e: React.MouseEvent<HTMLElement>) => {
    setColumnTypeMenuAnchor(e.currentTarget);
    setNewColumnTarget(columns.length);
    setColumnTypeMenuColumnId(null);
  };

  const handleColumnTypeSelect = (type: ColumnType) => {
    if (columnTypeMenuColumnId) {
      // Change existing column type
      const updated = columns.map((col) =>
        col.id === columnTypeMenuColumnId
          ? { ...col, type, options: type === 'select' || type === 'multiSelect' ? ['Option 1', 'Option 2'] : undefined }
          : col
      );
      onColumnsChange(updated);
    } else {
      // Add new column
      const newColumn = createDefaultColumn(type);
      onColumnsChange([...columns, newColumn]);

      // Update all existing rows with default value for new column
      const updatedRows = rows.map((row) => {
        const newData = { ...row.data };
        switch (type) {
          case 'number':
            newData[newColumn.id] = null;
            break;
          case 'select':
            newData[newColumn.id] = '';
            break;
          case 'multiSelect':
            newData[newColumn.id] = [];
            break;
          case 'date':
            newData[newColumn.id] = null;
            break;
          case 'person':
            newData[newColumn.id] = null;
            break;
          case 'link':
            newData[newColumn.id] = { url: '', text: '' };
            break;
          default:
            newData[newColumn.id] = '';
        }
        return { ...row, data: newData };
      });
      onRowsChange(updatedRows);
    }
    setColumnTypeMenuAnchor(null);
    setNewColumnTarget(null);
    setColumnTypeMenuColumnId(null);
  };

  const handleAddRow = () => {
    const newRow = createDefaultRow(columns);
    onRowsChange([...rows, newRow]);
  };

  const handleUpdateColumnTitle = (columnId: string, title: string) => {
    const updated = columns.map((col) => (col.id === columnId ? { ...col, title } : col));
    onColumnsChange(updated);
  };

  const handleDeleteColumn = (columnId: string) => {
    const updated = columns.filter((col) => col.id !== columnId);
    onColumnsChange(updated);

    // Remove data for deleted column from all rows
    const updatedRows = rows.map((row) => {
      const newData = { ...row.data };
      delete newData[columnId];
      return { ...row, data: newData };
    });
    onRowsChange(updatedRows);
  };

  const handleResizeColumn = (columnId: string, width: number) => {
    const updated = updateColumnWidth(columns, columnId, width);
    onColumnsChange(updated);
  };

  const handleCellChange = (rowId: string, columnId: string, value: any) => {
    const updated = updateRowData(rows, rowId, columnId, value);
    onRowsChange(updated);
  };

  const handleDeleteRow = (rowId: string) => {
    const updated = rows.filter((row) => row.id !== rowId);
    onRowsChange(updated);
  };

  const handleColumnTypeClick = (columnId: string) => {
    // Find the column header element to anchor the menu
    const headerElement = document.querySelector(`[data-column-id="${columnId}"]`) as HTMLElement;
    if (headerElement) {
      setColumnTypeMenuAnchor(headerElement);
      setColumnTypeMenuColumnId(columnId);
      setNewColumnTarget(null);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'white',
        borderRadius: '8px',
        border: '1px solid #e4e4e4',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
      }}
    >
      {/* Toolbar above table */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          padding: '8px 12px',
          borderBottom: '1px solid #e4e4e4',
          backgroundColor: 'white',
        }}
      >
        <IconButton
          size="small"
          sx={{
            padding: '4px',
            color: '#666',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <Download sx={{ fontSize: '18px' }} />
        </IconButton>
        <Button
          size="small"
          sx={{
            fontSize: '12px',
            textTransform: 'none',
            color: '#666',
            padding: '4px 8px',
            minWidth: 'auto',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          Figma
        </Button>
        <IconButton
          size="small"
          sx={{
            padding: '4px',
            color: '#666',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <Box
            sx={{
              width: 16,
              height: 16,
              border: '1px solid #666',
              borderRadius: '2px',
            }}
          />
        </IconButton>
        <IconButton
          size="small"
          sx={{
            padding: '4px',
            color: '#666',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <Visibility sx={{ fontSize: '18px' }} />
        </IconButton>
        <IconButton
          size="small"
          sx={{
            padding: '4px',
            color: '#666',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <MoreVert sx={{ fontSize: '18px' }} />
        </IconButton>
      </Box>

      <TableHeader
        columns={columns}
        onAddColumn={handleAddColumn}
        onUpdateColumnTitle={handleUpdateColumnTitle}
        onDeleteColumn={handleDeleteColumn}
        onResizeColumn={handleResizeColumn}
        onColumnTypeClick={handleColumnTypeClick}
      />

      <Box sx={{ maxHeight: '400px', overflowY: 'auto' }}>
        {rows.map((row, index) => (
          <TableRowComponent
            key={row.id}
            row={row}
            rowIndex={index}
            columns={columns}
            onCellChange={handleCellChange}
            onDeleteRow={handleDeleteRow}
            onOptionsChange={onOptionsChange}
          />
        ))}
      </Box>

      {/* Trash icon below last row - appears in Sno column */}
      {rows.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            padding: '4px 8px',
            minHeight: '32px',
            borderTop: '1px solid #e4e4e4',
          }}
        >
          <Box
            sx={{
              width: '60px',
              minWidth: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRight: '1px solid #e4e4e4',
            }}
          >
            <IconButton
              size="small"
              onClick={() => {
                // Delete last row when trash icon is clicked
                if (rows.length > 0) {
                  const lastRow = rows[rows.length - 1];
                  handleDeleteRow(lastRow.id);
                }
              }}
              sx={{
                padding: '4px',
                color: '#999',
                '&:hover': {
                  backgroundColor: 'rgba(244, 67, 54, 0.1)',
                  color: '#f44336',
                },
              }}
            >
              <DeleteIcon sx={{ fontSize: '18px' }} />
            </IconButton>
          </Box>
        </Box>
      )}

      <ColumnTypeMenu
        anchorEl={columnTypeMenuAnchor}
        onClose={() => {
          setColumnTypeMenuAnchor(null);
          setNewColumnTarget(null);
          setColumnTypeMenuColumnId(null);
        }}
        onSelectType={handleColumnTypeSelect}
      />
    </Box>
  );
};

export default Table;

