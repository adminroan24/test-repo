export interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: number;
  progress: number;
  estimated_hours: number;
  project_id: number;
  assignee_id?: number;
  created_at: string;
  due_date?: string;
}
