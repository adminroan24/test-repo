import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus } from "lucide-react";
import TaskTimer from './TaskTimer';
import NewTaskDialog from './NewTaskDialog';
import EditTaskDialog from './EditTaskDialog';
import { useToast } from "@/hooks/use-toast";

import { Task } from '@/types/task';

type TaskData = {
  title: string;
  description: string;
  status: string;
  priority: number;
  estimated_hours: number;
  project_id: number;
};

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

export default function KanbanBoard({ projectId }: { projectId?: number }) {
  const { toast } = useToast();
  const [showNewTaskDialog, setShowNewTaskDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskStatus, setNewTaskStatus] = useState('');

  
  const [columns, setColumns] = useState<Column[]>([
    { id: 'todo', title: 'To Do', tasks: [] },
    { id: 'in_progress', title: 'In Progress', tasks: [] },
    { id: 'done', title: 'Done', tasks: [] },
  ]);

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      const url = projectId 
        ? `${import.meta.env.VITE_API_URL}/projects/${projectId}/tasks/`
        : `${import.meta.env.VITE_API_URL}/tasks/`;
      const response = await fetch(url);
      const tasks = await response.json();
      
      // Group tasks by status
      const newColumns = columns.map(col => ({
        ...col,
        tasks: tasks.filter((task: Task) => task.status === col.id)
      }));
      setColumns(newColumns);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const openNewTaskDialog = (status: string) => {
    setNewTaskStatus(status);
    setShowNewTaskDialog(true);
  };

  const handleEditTask = async (task: Task) => {
    setEditingTask(task);
    setShowEditDialog(true);
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/tasks/${updatedTask.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedTask),
      });

      if (response.ok) {
        // Update local state
        const newColumns = columns.map(col => ({
          ...col,
          tasks: col.tasks.map(t => 
            t.id === updatedTask.id ? updatedTask : t
          )
        }));
        setColumns(newColumns);
        setShowEditDialog(false);
        setEditingTask(null);
        toast({
          title: "Task Updated",
          description: `Task "${updatedTask.title}" has been updated successfully`,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to update task. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleNewTask = async (taskData: TaskData) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/tasks/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...taskData,
          status: newTaskStatus,
          project_id: projectId || 0
        }),
      });

      if (response.ok) {
        const newTask = await response.json();
        // Update local state
        const newColumns = columns.map(col => {
          if (col.id === newTaskStatus) {
            return {
              ...col,
              tasks: [...col.tasks, newTask],
            };
          }
          return col;
        });
        setColumns(newColumns);
        setShowNewTaskDialog(false);
        toast({
          title: "Task Created",
          description: `New task "${newTask.title}" has been created`,
        });
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const onDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Find the task that was dragged
    const sourceColumn = columns.find(col => col.id === source.droppableId);
    const task = sourceColumn?.tasks.find(t => t.id === parseInt(draggableId));

    if (!task) return;

    // Update task status in backend
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...task,
          status: destination.droppableId,
        }),
      });

      if (response.ok) {
        // Update local state
        const newColumns = columns.map(col => {
          // Remove from source column
          if (col.id === source.droppableId) {
            return {
              ...col,
              tasks: col.tasks.filter(t => t.id !== task.id),
            };
          }
          // Add to destination column
          if (col.id === destination.droppableId) {
            return {
              ...col,
              tasks: [...col.tasks, { ...task, status: destination.droppableId }],
            };
          }
          return col;
        });
        setColumns(newColumns);
        toast({
          title: "Task Moved",
          description: `Task "${task.title}" moved to ${destination.droppableId.replace('_', ' ')}`,
        });
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-6">Kanban Board</h2>
      <div className="text-sm text-gray-500 mb-4">Scroll horizontally to view all columns. Drag tasks between columns to update their status.</div>
      <EditTaskDialog
        isOpen={showEditDialog}
        onClose={() => {
          setShowEditDialog(false);
          setEditingTask(null);
        }}
        onSubmit={handleUpdateTask}
        task={editingTask}
      />
      <NewTaskDialog
        isOpen={showNewTaskDialog}
        onClose={() => setShowNewTaskDialog(false)}
        onSubmit={handleNewTask}
        status={newTaskStatus}
        projectId={projectId}
      />
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex overflow-x-auto gap-6 px-4 sm:px-6 lg:px-8 pb-6 snap-x snap-mandatory scroll-smooth scrollbar-thin scrollbar-thumb-gray-400 hover:scrollbar-thumb-gray-500">
          {columns.map((column) => (
            <div key={column.id} className="bg-gray-100 p-4 rounded-lg flex-shrink-0 w-[320px] snap-start shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">{column.title}</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openNewTaskDialog(column.id)}
                  className="h-8 px-2"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Task
                </Button>
              </div>
              <Droppable droppableId={column.id}>
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="min-h-[200px] max-h-[calc(100vh-300px)] overflow-y-auto pr-2 space-y-3 scrollbar-thin scrollbar-thumb-gray-400 hover:scrollbar-thumb-gray-500 scroll-smooth"
                  >
                    {column.tasks.map((task, index) => (
                      <Draggable
                        key={task.id}
                        draggableId={task.id.toString()}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="mb-2"
                          >
                            <Card
                              className="cursor-pointer hover:shadow-md transition-shadow"
                              onClick={() => handleEditTask(task)}
                            >
                              <CardHeader>
                                <CardTitle className="text-lg">{task.title}</CardTitle>
                              </CardHeader>
                              <CardContent>
                                <p className="text-gray-600">{task.description}</p>
                                <div className="mt-2">
                                  <Badge 
                                    variant="secondary" 
                                    className={`${task.status === 'todo' ? 'bg-blue-500' : 
                                      task.status === 'in_progress' ? 'bg-yellow-500' : 
                                      task.status === 'done' ? 'bg-green-500' : 
                                      'bg-gray-500'}`}
                                  >
                                    Priority: {task.priority}
                                  </Badge>
                                </div>
                                <div className="mt-4">
                                  <TaskTimer taskId={task.id} />
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
