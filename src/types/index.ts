export interface Link {
  id: string;
  title: string;
  url: string;
  description: string;
  icon: string;
  display_order: number;
  is_active: boolean;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface NewLink {
  title: string;
  url: string;
  description?: string;
  icon?: string;
  display_order?: number;
  is_active?: boolean;
}
