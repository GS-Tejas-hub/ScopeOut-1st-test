export type ColumnType = 'text' | 'number' | 'select' | 'multiSelect' | 'date' | 'person' | 'link';

export interface Column {
  id: string;
  title: string;
  type: ColumnType;
  width: number;
  options?: string[]; // For select and multiSelect
}

export interface CellValue {
  [columnId: string]: any;
}

export interface TableRow {
  id: string;
  data: CellValue;
}

export interface TableData {
  columns: Column[];
  rows: TableRow[];
}

export interface TableNodeData extends TableData {
  width?: number;
  height?: number;
}

export interface Person {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export const COLUMN_TYPE_CONFIG: Record<ColumnType, { label: string; icon: string }> = {
  text: { label: 'Text', icon: 'Aa' },
  number: { label: 'Number', icon: '123' },
  select: { label: 'Select', icon: '▼' },
  multiSelect: { label: 'Multi Select', icon: '☑' },
  date: { label: 'Date', icon: '📅' },
  person: { label: 'Person', icon: '👤' },
  link: { label: 'Link', icon: '🔗' },
};

