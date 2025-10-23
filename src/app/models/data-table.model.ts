export interface TableColumn {
  key: string;
  label: string;
  type: 'text' | 'number' | 'image';
  sortable?: boolean;
}

export interface TableRow {
  [key: string]: any;
}

export interface DataTable {
  id?: string;
  name: string;
  description?: string;
  columns: TableColumn[];
  rows: TableRow[];
  createdAt?: Date;
  updatedAt?: Date;
}
