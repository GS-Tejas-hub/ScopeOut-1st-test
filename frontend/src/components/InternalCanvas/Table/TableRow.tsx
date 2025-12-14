import React, { useState } from 'react';
import { Box, IconButton, Typography, Avatar } from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { Column, TableRow as TableRowType, Person } from './types';
import TextEditor from './editors/TextEditor';
import NumberEditor from './editors/NumberEditor';
import SelectEditor from './editors/SelectEditor';
import MultiSelectEditor from './editors/MultiSelectEditor';
import DateEditor from './editors/DateEditor';
import PersonEditor from './editors/PersonEditor';
import LinkEditor from './editors/LinkEditor';

interface TableRowProps {
  row: TableRowType;
  rowIndex: number;
  columns: Column[];
  onCellChange: (rowId: string, columnId: string, value: any) => void;
  onDeleteRow: (rowId: string) => void;
  onOptionsChange?: (columnId: string, options: string[]) => void;
  isLastRow?: boolean;
}

const TableRow: React.FC<TableRowProps> = ({
  row,
  rowIndex,
  columns,
  onCellChange,
  onDeleteRow,
  onOptionsChange,
  isLastRow = false,
}) => {
  const [editingCell, setEditingCell] = useState<{ rowId: string; columnId: string } | null>(null);
  const [hoveredRow, setHoveredRow] = useState(false);

  const renderCellContent = (column: Column, value: any) => {
    if (editingCell?.rowId === row.id && editingCell?.columnId === column.id) {
      switch (column.type) {
        case 'text':
          return (
            <TextEditor
              value={value || ''}
              onChange={(val) => onCellChange(row.id, column.id, val)}
              onBlur={() => setEditingCell(null)}
              onCancel={() => setEditingCell(null)}
            />
          );
        case 'number':
          return (
            <NumberEditor
              value={value}
              onChange={(val) => onCellChange(row.id, column.id, val)}
              onBlur={() => setEditingCell(null)}
              onCancel={() => setEditingCell(null)}
            />
          );
        case 'select':
          return (
            <SelectEditor
              value={value || ''}
              options={column.options || []}
              onChange={(val) => onCellChange(row.id, column.id, val)}
              onBlur={() => setEditingCell(null)}
              onCancel={() => setEditingCell(null)}
              onOptionsChange={(options) => onOptionsChange?.(column.id, options)}
            />
          );
        case 'multiSelect':
          return (
            <MultiSelectEditor
              value={value || []}
              options={column.options || []}
              onChange={(val) => onCellChange(row.id, column.id, val)}
              onBlur={() => setEditingCell(null)}
              onCancel={() => setEditingCell(null)}
              onOptionsChange={(options) => onOptionsChange?.(column.id, options)}
            />
          );
        case 'date':
          return (
            <DateEditor
              value={value}
              onChange={(val) => onCellChange(row.id, column.id, val)}
              onBlur={() => setEditingCell(null)}
              onCancel={() => setEditingCell(null)}
            />
          );
        case 'person':
          return (
            <PersonEditor
              value={value}
              onChange={(val) => onCellChange(row.id, column.id, val)}
              onBlur={() => setEditingCell(null)}
              onCancel={() => setEditingCell(null)}
            />
          );
        case 'link':
          return (
            <LinkEditor
              value={value}
              onChange={(val) => onCellChange(row.id, column.id, val)}
              onBlur={() => setEditingCell(null)}
              onCancel={() => setEditingCell(null)}
            />
          );
        default:
          return null;
      }
    }

    // Display mode
    switch (column.type) {
      case 'text':
      case 'number':
        return (
          <Typography
            sx={{
              fontSize: '14px',
              color: value ? '#333' : '#999',
              fontStyle: value ? 'normal' : 'italic',
            }}
          >
            {value ?? (column.type === 'text' ? 'XXXXXX' : '')}
          </Typography>
        );
      case 'select':
        return (
          <Typography
            sx={{
              fontSize: '14px',
              color: value ? '#333' : '#999',
              fontStyle: value ? 'normal' : 'italic',
            }}
          >
            {value || 'XXXXXX'}
          </Typography>
        );
      case 'multiSelect':
        const multiValues = Array.isArray(value) ? value : [];
        if (multiValues.length === 0) {
          return (
            <Typography sx={{ fontSize: '14px', color: '#999', fontStyle: 'italic' }}>
              XXXXXX
            </Typography>
          );
        }
        return (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {multiValues.map((val: string, idx: number) => (
              <Box
                key={idx}
                sx={{
                  padding: '2px 8px',
                  backgroundColor: '#e3f2fd',
                  borderRadius: '4px',
                  fontSize: '12px',
                }}
              >
                {val}
              </Box>
            ))}
          </Box>
        );
      case 'date':
        if (!value) {
          return (
            <Typography sx={{ fontSize: '14px', color: '#999', fontStyle: 'italic' }}>
              XXXXXX
            </Typography>
          );
        }
        const date = new Date(value);
        return (
          <Typography sx={{ fontSize: '14px', color: '#333' }}>
            {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </Typography>
        );
      case 'person':
        if (!value) {
          return (
            <Typography sx={{ fontSize: '14px', color: '#999', fontStyle: 'italic' }}>
              XXXXXX
            </Typography>
          );
        }
        const person = value as Person;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ width: 20, height: 20, fontSize: '12px', bgcolor: '#2B776E' }}>
              {person.name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography sx={{ fontSize: '14px', color: '#333' }}>{person.name}</Typography>
          </Box>
        );
      case 'link':
        if (!value || !value.url) {
          return (
            <Typography sx={{ fontSize: '14px', color: '#999', fontStyle: 'italic' }}>
              XXXXXX
            </Typography>
          );
        }
        return (
          <Typography
            component="a"
            href={value.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              fontSize: '14px',
              color: '#2B776E',
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            {value.text || value.url}
          </Typography>
        );
      default:
        return null;
    }
  };

  return (
    <Box
      onMouseEnter={() => setHoveredRow(true)}
      onMouseLeave={() => setHoveredRow(false)}
      sx={{
        display: 'flex',
        borderBottom: '1px solid #e4e4e4',
        backgroundColor: hoveredRow ? 'rgba(0, 0, 0, 0.02)' : 'transparent',
        transition: 'background-color 0.2s',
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
          justifyContent: 'center',
          borderRight: '1px solid #e4e4e4',
          fontSize: '14px',
          color: '#333',
          fontWeight: 400,
        }}
      >
        {rowIndex + 1}
      </Box>

      {/* Data cells */}
      {columns.map((column) => {
        const value = row.data[column.id];
        const isEditing = editingCell?.rowId === row.id && editingCell?.columnId === column.id;

        return (
          <Box
            key={column.id}
            onClick={() => setEditingCell({ rowId: row.id, columnId: column.id })}
            sx={{
              width: `${column.width}px`,
              minWidth: `${column.width}px`,
              padding: '8px',
              borderRight: '1px solid #e4e4e4',
              display: 'flex',
              alignItems: 'center',
              cursor: 'text',
              border: isEditing ? '2px solid #2B776E' : '1px solid transparent',
              borderRadius: isEditing ? '4px' : 0,
              minHeight: '40px',
            }}
          >
            {renderCellContent(column, value)}
          </Box>
        );
      })}

      {/* Empty space for alignment */}
      <Box
        sx={{
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '40px',
        }}
      />
    </Box>
  );
};

export default TableRow;

