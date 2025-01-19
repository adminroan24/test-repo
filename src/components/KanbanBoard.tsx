import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus } from "lucide-react";
import TaskTimer from './TaskTimer';
import NewTaskDialog from './NewTaskDialog';

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: number;
  progress: number;
  estimated_hours: number;
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

export default function KanbanBoard({ projectId }: { projectId?: number }) {
  const [showNewTaskDialog, setShowNewTaskDialog] = useState(false);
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

  const handleNewTask = async (taskData: any) => {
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
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Kanban Board</h2>
      <NewTaskDialog
        isOpen={showNewTaskDialog}
        onClose={() => setShowNewTaskDialog(false)}
        onSubmit={handleNewTask}
        status={newTaskStatus}
        projectId={projectId}
      />
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-4 sm:px-6 lg:px-8">
          {columns.map((column) => (
            <div key={column.id} className="bg-gray-100 p-4 rounded-lg min-w-[280px] md:min-w-0">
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
                    className="min-h-[500px]"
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
                            <Card>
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
