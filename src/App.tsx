import { useState } from 'react';
import ProjectList from './components/ProjectList';
import TaskList from './components/TaskList';
import KanbanBoard from './components/KanbanBoard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";

function App() {
  const [selectedProjectId, setSelectedProjectId] = useState<number | undefined>(undefined);

  return (
    <div className="container mx-auto max-w-7xl">
      <header className="py-4 sm:py-6 px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-center">Task Manager Pro</h1>
      </header>
      <main>
        <ProjectList onProjectSelect={setSelectedProjectId} />
        <Tabs defaultValue="list" className="mt-6">
          <TabsList>
            <TabsTrigger value="list">List View</TabsTrigger>
            <TabsTrigger value="kanban">Kanban Board</TabsTrigger>
          </TabsList>
          <TabsContent value="list">
            <TaskList projectId={selectedProjectId} />
          </TabsContent>
          <TabsContent value="kanban">
            <KanbanBoard projectId={selectedProjectId} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App
