export interface ContentBlock {
  id?: string;
  type: 'text' | 'image' | 'table';
  content: string;
  order: number;
  imageUrl?: string;
  imageCaption?: string;
  tableData?: any;
}

export interface Chapter {
  id?: string;
  title: string;
  order: number;
  description?: string;
  contentBlocks: ContentBlock[];
  createdAt?: Date;
  updatedAt?: Date;
}
