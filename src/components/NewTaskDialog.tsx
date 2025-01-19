import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import type { FormEvent, ChangeEvent } from 'react';

interface TaskData {
  title: string;
  description: string;
  priority: number;
  estimated_hours: number;
  status: string;
  project_id: number;
}

interface NewTaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: TaskData) => void;
  status: string;
  projectId?: number;
}

interface NewTaskDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: TaskData) => void;
  status: string;
  projectId?: number;
}

export default function NewTaskDialog({ isOpen, onClose, onSubmit, status, projectId }: NewTaskDialogProps) {
  const [task, setTask] = useState<TaskData>({
    title: '',
    description: '',
    priority: 1,
    estimated_hours: 0,
    status: status,
    project_id: projectId || 0
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(task);
    setTask({
      title: '',
      description: '',
      priority: 1,
      estimated_hours: 0,
      status: status,
      project_id: projectId || 0
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={task.title}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setTask({ ...task, title: e.target.value })}
              placeholder="Enter task title"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={task.description}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setTask({ ...task, description: e.target.value })}
              placeholder="Enter task description"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Input
                id="priority"
                type="number"
                min="1"
                max="5"
                value={task.priority}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setTask({ ...task, priority: parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimated_hours">Estimated Hours</Label>
              <Input
                id="estimated_hours"
                type="number"
                min="0"
                step="0.5"
                value={task.estimated_hours}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setTask({ ...task, estimated_hours: parseFloat(e.target.value) })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Create Task</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
