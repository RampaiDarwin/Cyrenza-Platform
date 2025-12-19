// Example: How to use the updated API services in components

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cyrenzaApi } from '@/services/cyrenzaApi';

// Type definitions
interface Message {
  id: string;
  content: string;
  senderId: string;
  timestamp: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  assignedTo?: string;
}

interface Employee {
  id: string;
  name: string;
  role: string;
  status: string;
}

interface Integration {
  id: string;
  name: string;
  connected: boolean;
}

interface DashboardData {
  dashboard: any;
  employeeMetrics: {
    active: number;
  };
  taskMetrics: {
    total: number;
    completionRate: number;
  };
}

// Example 1: AI Employee Chat Component
export const AIEmployeeChat = ({ employeeId }: { employeeId: string }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    // Get conversation history
    const loadConversation = async () => {
      try {
        const conversations = await api.aiEmployees.getConversations(employeeId);
        if (conversations.length > 0) {
          const messagesData = await api.messages.getByConversation(conversations[0].id);
          setMessages(messagesData);
        }
      } catch (error) {
        console.error('Failed to load conversation:', error);
      }
    };

    loadConversation();

    // Set up real-time message listening (simplified for demo)
    // Note: Actual WebSocket implementation would depend on your WebSocket service structure

    // Cleanup function would remove listeners
    return () => {
      // Cleanup WebSocket listeners
    };
  }, [employeeId]);

  const sendMessage = async () => {
    try {
      // Send message via API
      const response = await api.aiEmployees.sendMessage(employeeId, newMessage);
      
      // Update local state
      setMessages(prev => [...prev, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map(message => (
          <div key={message.id} className="message">
            {message.content}
          </div>
        ))}
      </div>
      <div className="input-area">
        <input 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

// Example 2: Task Management Component
export const TaskManager = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    // Load tasks and employees
    const loadData = async () => {
      try {
        const [tasksData, employeesData] = await Promise.all([
          api.tasks.getAll(),
          api.aiEmployees.getAll()
        ]);
        setTasks(tasksData);
        setEmployees(employeesData);
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    };

    loadData();

    // Set up real-time task updates (simplified for demo)

    // Cleanup function would remove listeners
    return () => {
      // Cleanup WebSocket listeners
    };
  }, []);

  const assignTask = async (taskId: string, employeeId: string) => {
    try {
      await api.tasks.assignToEmployee(taskId, employeeId);
      // Task update will come via WebSocket
    } catch (error) {
      console.error('Failed to assign task:', error);
    }
  };

  const updateTaskStatus = async (taskId: string, status: string) => {
    try {
      await api.tasks.updateStatus(taskId, status);
      // Task update will come via WebSocket
    } catch (error) {
      console.error('Failed to update task status:', error);
    }
  };

  return (
    <div className="task-manager">
      {tasks.map(task => (
        <div key={task.id} className="task-card">
          <h3>{task.title}</h3>
          <p>{task.description}</p>
          <select 
            value={task.assignedTo || ''}
            onChange={(e) => assignTask(task.id, e.target.value)}
          >
            <option value="">Unassigned</option>
            {employees.map(employee => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
          <select 
            value={task.status}
            onChange={(e) => updateTaskStatus(task.id, e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      ))}
    </div>
  );
};

// Example 3: File Upload Component
export const FileUploader = () => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileUpload = async (files: FileList) => {
    setUploading(true);
    setUploadProgress(0);

    try {
      if (files.length === 1) {
        // Single file upload
        const response = await api.files.upload(files[0], {
          category: 'documents',
          project: 'current'
        });
        console.log('File uploaded:', response);
      } else {
        // Multiple file upload
        const response = await api.files.uploadMultiple(files, {
          category: 'documents',
          project: 'current'
        });
        console.log('Files uploaded:', response);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="file-uploader">
      <input 
        type="file" 
        multiple 
        onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
        disabled={uploading}
      />
      {uploading && (
        <div className="upload-progress">
          <div>Uploading... {uploadProgress}%</div>
        </div>
      )}
    </div>
  );
};

// Example 4: Integration Management Component
export const IntegrationManager = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);

  useEffect(() => {
    const loadIntegrations = async () => {
      try {
        const data = await api.integrations.getAll();
        setIntegrations(data);
      } catch (error) {
        console.error('Failed to load integrations:', error);
      }
    };

    loadIntegrations();
  }, []);

  const connectSlack = async () => {
    try {
      // This would typically redirect to Slack OAuth
      const authUrl = `https://slack.com/oauth/v2/authorize?client_id=${import.meta.env.VITE_SLACK_CLIENT_ID}&redirect_uri=${window.location.origin}/integrations/slack/callback`;
      window.location.href = authUrl;
    } catch (error) {
      console.error('Failed to connect Slack:', error);
    }
  };

  const disconnectIntegration = async (integrationId: string) => {
    try {
      if (integrationId === 'slack') {
        await api.integrations.slack.disconnect();
      } else if (integrationId === 'notion') {
        await api.integrations.notion.disconnect();
      } else if (integrationId === 'google') {
        await api.integrations.google.disconnect();
      }
      // Reload integrations
      const data = await api.integrations.getAll();
      setIntegrations(data);
    } catch (error) {
      console.error('Failed to disconnect integration:', error);
    }
  };

  return (
    <div className="integration-manager">
      <h2>Integrations</h2>
      {integrations.map(integration => (
        <div key={integration.id} className="integration-card">
          <h3>{integration.name}</h3>
          <p>Status: {integration.connected ? 'Connected' : 'Disconnected'}</p>
          {integration.connected ? (
            <button onClick={() => disconnectIntegration(integration.id)}>
              Disconnect
            </button>
          ) : (
            <button onClick={connectSlack}>
              Connect
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

// Example 5: Analytics Dashboard Component
export const AnalyticsDashboard = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [timeframe, setTimeframe] = useState('7d');

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const [dashboard, employeeMetrics, taskMetrics] = await Promise.all([
          api.analytics.getDashboard(),
          api.analytics.getEmployeeMetrics(undefined, timeframe),
          api.analytics.getTaskMetrics(timeframe)
        ]);

        setDashboardData({
          dashboard,
          employeeMetrics,
          taskMetrics
        });
      } catch (error) {
        console.error('Failed to load analytics:', error);
      }
    };

    loadAnalytics();
  }, [timeframe]);

  return (
    <div className="analytics-dashboard">
      <div className="timeframe-selector">
        <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
          <option value="1d">Last 24 hours</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
      </div>

      {dashboardData && (
        <div className="dashboard-widgets">
          <div className="widget">
            <h3>Total Tasks</h3>
            <p>{dashboardData.taskMetrics.total}</p>
          </div>
          <div className="widget">
            <h3>Active AI Employees</h3>
            <p>{dashboardData.employeeMetrics.active}</p>
          </div>
          <div className="widget">
            <h3>Completion Rate</h3>
            <p>{dashboardData.taskMetrics.completionRate}%</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default {
  AIEmployeeChat,
  TaskManager,
  FileUploader,
  IntegrationManager,
  AnalyticsDashboard
};
