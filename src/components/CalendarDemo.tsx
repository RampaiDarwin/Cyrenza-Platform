import React, { useEffect } from 'react';
import { InteractiveCalendar } from './InteractiveCalendar';
import { useTaskStore } from '../stores/taskStore';

// Sample initial tasks
const initialTasks = [
  {
    title: 'Team Meeting',
    description: 'Weekly team sync and project updates',
    date: new Date(2025, 6, 28), // July 28, 2025
    time: '14:00',
    priority: 'high' as const,
    assignee: 'John Doe',
    category: 'Meeting',
    status: 'pending' as const
  },
  {
    title: 'Project Review',
    description: 'Review completed milestones and upcoming deliverables',
    date: new Date(2025, 6, 30), // July 30, 2025
    time: '10:00',
    priority: 'medium' as const,
    assignee: 'Jane Smith',
    category: 'Review',
    status: 'pending' as const
  },
  {
    title: 'Client Presentation',
    description: 'Present Q3 progress to stakeholders',
    date: new Date(2025, 7, 5), // August 5, 2025
    time: '15:30',
    priority: 'critical' as const,
    assignee: 'Mike Johnson',
    category: 'Meeting',
    status: 'pending' as const
  },
  {
    title: 'Code Review Session',
    description: 'Review recent pull requests and code quality',
    date: new Date(2025, 6, 29), // July 29, 2025
    time: '11:00',
    priority: 'medium' as const,
    assignee: 'Sarah Wilson',
    category: 'Development',
    status: 'in-progress' as const
  }
];

export const CalendarDemo: React.FC = () => {
  const { tasks, addTask, updateTask, deleteTask } = useTaskStore();

  // Initialize with sample tasks if store is empty
  useEffect(() => {
    if (tasks.length === 0) {
      initialTasks.forEach(task => addTask(task));
    }
  }, [tasks.length, addTask]);

  const handleTaskCreate = (newTask: any) => {
    // Extract the task data without id, createdAt, updatedAt
    const { id, createdAt, updatedAt, ...taskData } = newTask;
    addTask(taskData);
  };

  const handleTaskUpdate = (updatedTask: any) => {
    const { id, createdAt, ...updates } = updatedTask;
    updateTask(id, updates);
  };

  const handleTaskDelete = (taskId: string) => {
    deleteTask(taskId);
  };

  return (
    <div className="w-full">
      <InteractiveCalendar
        initialTasks={tasks}
        onTaskCreate={handleTaskCreate}
        onTaskUpdate={handleTaskUpdate}
        onTaskDelete={handleTaskDelete}
      />
    </div>
  );
};
