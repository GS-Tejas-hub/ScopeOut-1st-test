import { Column, TableRow, ColumnType } from './types';

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const createDefaultColumn = (type: ColumnType, title?: string): Column => {
  return {
    id: generateId(),
    title: title || `New ${type}`,
    type,
    width: 150,
    options: type === 'select' || type === 'multiSelect' ? ['Option 1', 'Option 2'] : undefined,
  };
};

export const createDefaultRow = (columns: Column[]): TableRow => {
  const data: Record<string, any> = {};
  columns.forEach((col) => {
    switch (col.type) {
      case 'number':
        data[col.id] = null;
        break;
      case 'select':
        data[col.id] = '';
        break;
      case 'multiSelect':
        data[col.id] = [];
        break;
      case 'date':
        data[col.id] = null;
        break;
      case 'person':
        data[col.id] = null;
        break;
      case 'link':
        data[col.id] = { url: '', text: '' };
        break;
      default:
        data[col.id] = '';
    }
  });
  return {
    id: generateId(),
    data,
  };
};

export const reorderColumns = (columns: Column[], sourceIndex: number, destinationIndex: number): Column[] => {
  const result = [...columns];
  const [removed] = result.splice(sourceIndex, 1);
  result.splice(destinationIndex, 0, removed);
  return result;
};

export const updateRowData = (rows: TableRow[], rowId: string, columnId: string, value: any): TableRow[] => {
  return rows.map((row) => {
    if (row.id === rowId) {
      return {
        ...row,
        data: {
          ...row.data,
          [columnId]: value,
        },
      };
    }
    return row;
  });
};

export const updateColumnWidth = (columns: Column[], columnId: string, width: number): Column[] => {
  return columns.map((col) => (col.id === columnId ? { ...col, width: Math.max(80, width) } : col));
};

