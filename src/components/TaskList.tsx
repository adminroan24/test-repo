import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: number;
  progress: number;
  estimated_hours: number;
}

export default function TaskList({ projectId }: { projectId?: number }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      const url = projectId 
        ? `${import.meta.env.VITE_API_URL}/projects/${projectId}/tasks/`
        : `${import.meta.env.VITE_API_URL}/tasks/`;
      const response = await fetch(url);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'bg-blue-500';
      case 'in_progress':
        return 'bg-yellow-500';
      case 'done':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Tasks</h2>
      <div className="grid grid-cols-1 gap-4 sm:gap-6">
        {tasks.map((task) => (
          <Card key={task.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="space-y-2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <CardTitle className="text-lg sm:text-xl">{task.title}</CardTitle>
                <Badge variant="secondary" className={`${getStatusColor(task.status)} text-white px-3 py-1`}>
                  {task.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 text-sm sm:text-base">{task.description}</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm sm:text-base font-medium">
                  <span>Progress</span>
                  <span>{task.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 sm:h-3">
                  <div
                    className="bg-blue-600 h-2.5 sm:h-3 rounded-full transition-all"
                    style={{ width: `${task.progress}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-between gap-2 text-sm sm:text-base text-gray-600">
                <div>Estimated Hours: {task.estimated_hours}</div>
                <div>Priority: {task.priority}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
