export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  updatedAt: string;
  isDeleted: boolean;
}

export type ViewMode = 'dashboard' | 'editor' | 'trash' | 'profile';
