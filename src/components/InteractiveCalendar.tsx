import React, { useState, useCallback } from 'react';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Edit2, 
  Trash2, 
  Clock, 
  User, 
  X,
  Circle,
  AlertCircle,
  AlertTriangle,
  XCircle,
  Timer,
  RefreshCw,
  CheckCircle,
  Briefcase,
  Users,
  BarChart3,
  FileText
} from 'lucide-react';
import { InlineDropdown } from './ui/InlineDropdown';
import { useAIEmployeesStore } from '../store';
import { useTaskStore, type Task } from '../stores/taskStore';

interface InteractiveCalendarProps {
  compact?: boolean;
}

export const InteractiveCalendar: React.FC<InteractiveCalendarProps> = ({ compact = false }) => {
  const { getTasksForDate, deleteTask } = useTaskStore();
  const { employees } = useAIEmployeesStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showTaskDetails, setShowTaskDetails] = useState<Task | null>(null);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const today = new Date();

  const navigateMonth = useCallback((direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  }, []);

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  }, []);

  const getTasksForSelectedDate = useCallback((date: Date) => {
    try {
      return getTasksForDate(date);
    } catch (error) {
      console.warn('Error getting tasks for date:', error);
      return [];
    }
  }, [getTasksForDate]);

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-primary-100 text-primary-800';
      case 'pending': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: Date) => {
    try {
      if (!(date instanceof Date) || isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.warn('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(clickedDate);
  };

  const openTaskModal = (date?: Date) => {
    if (date) {
      setSelectedDate(date);
    }
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const openTaskDetails = (task: Task) => {
    setShowTaskDetails(task);
  };

  const closeTaskDetails = () => {
    setShowTaskDetails(null);
  };

  const editTask = (task: Task) => {
    setEditingTask(task);
    setShowTaskModal(true);
    setShowTaskDetails(null);
  };

  const handleDeleteTask = (taskId: string) => {
    deleteTask(taskId);
    setShowTaskDetails(null);
  };

  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells for days before the first day of month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(
        <div key={`empty-${i}`} className="p-2 h-24 border border-gray-100"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayTasks = getTasksForSelectedDate(dayDate);
      const isToday = dayDate.toDateString() === today.toDateString();
      const isSelected = selectedDate && dayDate.toDateString() === selectedDate.toDateString();

      days.push(
        <div
          key={day}
          className={`p-2 h-28 border border-gray-100 cursor-pointer hover:bg-gray-50 relative overflow-hidden ${
            isToday ? 'bg-primary-50 border-primary-200' : ''
          } ${isSelected ? 'bg-primary-100 border-primary-300' : ''}`}
          onClick={() => handleDateClick(day)}
        >
          <div className={`text-sm font-medium ${isToday ? 'text-primary-600' : 'text-gray-900'}`}>
            {day}
          </div>
          <div className="mt-1 space-y-0.5">
            {dayTasks.slice(0, 2).map((task) => (
              <div
                key={task.id}
                className="bg-white border border-gray-200 rounded p-1 cursor-pointer hover:shadow-sm transition-all duration-200 group text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  openTaskDetails(task);
                }}
                title={task.title}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-1.5 h-1.5 rounded-full ${getPriorityColor(task.priority)}`}></div>
                  <span className={`text-xs px-1 py-0.5 rounded-full font-medium ${getStatusColor(task.status)} leading-none`}>
                    {task.status === 'completed' ? 'Done' : 
                     task.status === 'in-progress' ? 'Active' : 'Todo'}
                  </span>
                </div>
                <div className="font-medium text-gray-900 truncate group-hover:text-primary-600 transition-colors mt-0.5">
                  {task.title}
                </div>
              </div>
            ))}
            {dayTasks.length > 2 && (
              <div className="text-xs text-gray-500 bg-gray-50 rounded px-1 py-0.5 text-center">
                +{dayTasks.length - 2} more
              </div>
            )}
          </div>
          <button
            className="absolute bottom-1 right-1 w-4 h-4 bg-primary-500 text-white rounded-full flex items-center justify-center hover:bg-primary-600 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              openTaskModal(dayDate);
            }}
          >
            <Plus size={10} />
          </button>
        </div>
      );
    }

    return days;
  };

  if (compact) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => navigateMonth('next')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-7 gap-1 text-xs">
          {daysOfWeek.map(day => (
            <div key={day} className="text-center font-medium text-gray-500 py-1">
              {day.substring(0, 1)}
            </div>
          ))}
          {Array.from({ length: firstDayOfMonth }, (_, i) => (
            <div key={`empty-${i}`} className="h-8"></div>
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const dayTasks = getTasksForSelectedDate(dayDate);
            const isToday = dayDate.toDateString() === today.toDateString();
            
            return (
              <div
                key={day}
                className={`h-8 flex items-center justify-center text-xs cursor-pointer hover:bg-gray-100 rounded relative ${
                  isToday ? 'bg-primary-100 text-primary-600 font-semibold' : ''
                }`}
                onClick={() => handleDateClick(day)}
              >
                {day}
                {dayTasks.length > 0 && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary-500 rounded-full"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition-colors"
            >
              Today
            </button>
          </div>
        </div>
        <button
          onClick={() => openTaskModal()}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          <span>Add Task</span>
        </button>
      </div>

      <div className="flex">
        {/* Calendar Grid */}
        <div className="flex-1 p-6">
          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-px mb-2">
            {daysOfWeek.map(day => (
              <div key={day} className="p-3 text-center font-semibold text-gray-700 bg-gray-50">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-px bg-gray-200 group">
            {renderCalendarDays()}
          </div>
        </div>

        {/* Selected Date Tasks Sidebar */}
        {selectedDate && (
          <div className="w-80 border-l border-gray-200 p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {formatDate(selectedDate)}
              </h3>
              <p className="text-sm text-gray-600">
                {getTasksForSelectedDate(selectedDate).length} task(s) scheduled
              </p>
            </div>

            <div className="space-y-3">
              {getTasksForSelectedDate(selectedDate).map((task) => (
                <div
                  key={task.id}
                  className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors cursor-pointer border border-gray-100"
                  onClick={() => openTaskDetails(task)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(task.status)}`}>
                        {task.status === 'in-progress' ? 'In Progress' : 
                         task.status === 'completed' ? 'Done' : 
                         task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                      </span>
                    </div>
                    {task.time && (
                      <div className="flex items-center gap-1 text-gray-500">
                        <Clock size={12} />
                        <span className="text-xs">{task.time}</span>
                      </div>
                    )}
                  </div>
                  
                  <h4 className="font-medium text-gray-900 mb-1 line-clamp-2">{task.title}</h4>
                  
                  {task.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">{task.description}</p>
                  )}
                  
                  {task.assignee && (
                    <div className="flex items-center gap-1 text-gray-500">
                      <User size={12} />
                      <span className="text-xs">
                        {employees.find(emp => emp.name === task.assignee)?.role || task.assignee}
                      </span>
                    </div>
                  )}
                </div>
              ))}
              
              {getTasksForSelectedDate(selectedDate).length === 0 && (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-2">
                    <Calendar size={48} className="mx-auto" />
                  </div>
                  <p className="text-gray-500 text-sm mb-3">No tasks scheduled for this day</p>
                  <button
                    onClick={() => openTaskModal(selectedDate)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Add a task
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal
          isOpen={showTaskModal}
          onClose={() => {
            setShowTaskModal(false);
            setEditingTask(null);
          }}
          selectedDate={selectedDate}
          editingTask={editingTask}
        />
      )}

      {/* Task Details Modal */}
      {showTaskDetails && (
        <TaskDetailsModal
          task={showTaskDetails}
          onClose={closeTaskDetails}
          onEdit={editTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
};

// Task Modal Component
const TaskModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  editingTask: Task | null;
}> = ({ isOpen, onClose, selectedDate, editingTask }) => {
  const { addTask, updateTask } = useTaskStore();
  const { employees } = useAIEmployeesStore();
  
  // Helper function to get employee role from name
  const getEmployeeRole = (employeeName: string): string => {
    if (!employeeName) return '';
    const employee = employees.find(emp => emp.name === employeeName);
    return employee ? employee.role : employeeName;
  };

  // Helper function to get employee name from role
  const getEmployeeNameFromRole = (role: string): string => {
    if (!role) return '';
    const employee = employees.find(emp => emp.role === role);
    return employee ? employee.name : role;
  };

  const [formData, setFormData] = useState({
    title: editingTask?.title || '',
    description: editingTask?.description || '',
    date: editingTask?.date ? editingTask.date.toISOString().split('T')[0] : 
          selectedDate ? selectedDate.toISOString().split('T')[0] : 
          new Date().toISOString().split('T')[0],
    time: editingTask?.time || '',
    priority: editingTask?.priority || 'medium' as Task['priority'],
    assignee: editingTask?.assignee ? getEmployeeRole(editingTask.assignee) : '',
    category: editingTask?.category || '',
    status: editingTask?.status || 'pending' as Task['status']
  });

  const priorityOptions = [
    { value: 'low', label: 'Low', icon: <Circle className="w-4 h-4 text-green-500" /> },
    { value: 'medium', label: 'Medium', icon: <AlertCircle className="w-4 h-4 text-yellow-500" /> },
    { value: 'high', label: 'High', icon: <AlertTriangle className="w-4 h-4 text-orange-500" /> },
    { value: 'critical', label: 'Critical', icon: <XCircle className="w-4 h-4 text-red-500" /> }
  ];

  const statusOptions = [
    { value: 'pending', label: 'Pending', icon: <Timer className="w-4 h-4 text-gray-500" /> },
    { value: 'in-progress', label: 'In Progress', icon: <RefreshCw className="w-4 h-4 text-blue-500" /> },
    { value: 'completed', label: 'Completed', icon: <CheckCircle className="w-4 h-4 text-green-500" /> }
  ];

  const categoryOptions = [
    { value: 'Work', label: 'Work', icon: <Briefcase className="w-4 h-4 text-blue-600" /> },
    { value: 'Personal', label: 'Personal', icon: <User className="w-4 h-4 text-purple-500" /> },
    { value: 'Meeting', label: 'Meeting', icon: <Users className="w-4 h-4 text-indigo-500" /> },
    { value: 'Project', label: 'Project', icon: <BarChart3 className="w-4 h-4 text-emerald-500" /> },
    { value: 'Other', label: 'Other', icon: <FileText className="w-4 h-4 text-gray-500" /> }
  ];

  const employeeOptions = employees.map(emp => ({
    value: emp.role,
    label: emp.role,
    icon: <User className="w-4 h-4 text-blue-500" />
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const taskData = {
      ...formData,
      date: new Date(formData.date),
      assignee: formData.assignee ? getEmployeeNameFromRole(formData.assignee) : undefined
    };

    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }
    
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        // Only close if clicking the backdrop, not the modal content
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Task Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter task title"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter task description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <InlineDropdown
              options={priorityOptions}
              value={formData.priority}
              onChange={(value) => setFormData({ ...formData, priority: value as Task['priority'] })}
              placeholder="Select priority"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <InlineDropdown
              options={categoryOptions}
              value={formData.category}
              onChange={(value) => setFormData({ ...formData, category: value })}
              placeholder="Select category"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assign to AI Employee
            </label>
            <InlineDropdown
              options={employeeOptions}
              value={formData.assignee}
              onChange={(value) => setFormData({ ...formData, assignee: value })}
              placeholder="Select AI employee"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <InlineDropdown
              options={statusOptions}
              value={formData.status}
              onChange={(value) => setFormData({ ...formData, status: value as Task['status'] })}
              placeholder="Select status"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              {editingTask ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Task Details Modal Component
const TaskDetailsModal: React.FC<{
  task: Task;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}> = ({ task, onClose, onEdit, onDelete }) => {
  const { employees } = useAIEmployeesStore();
  
  // Helper function to get employee role from name
  const getEmployeeRole = (employeeName: string): string => {
    if (!employeeName) return '';
    const employee = employees.find(emp => emp.name === employeeName);
    return employee ? employee.role : employeeName;
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress': return 'bg-primary-100 text-primary-800 border-primary-200';
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (date: Date) => {
    try {
      if (!(date instanceof Date) || isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.warn('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        // Only close if clicking the backdrop, not the modal content
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Task Details</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onEdit(task)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Edit Task"
            >
              <Edit2 size={18} />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
              title="Delete Task"
            >
              <Trash2 size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h4 className="text-xl font-semibold text-gray-900 mb-2">{task.title}</h4>
            {task.description && (
              <p className="text-gray-600 leading-relaxed">{task.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Calendar size={18} className="text-gray-400" />
              <div>
                <div className="text-sm text-gray-500">Date</div>
                <div className="font-medium">{formatDate(task.date)}</div>
              </div>
            </div>

            {task.time && (
              <div className="flex items-center space-x-2">
                <Clock size={18} className="text-gray-400" />
                <div>
                  <div className="text-sm text-gray-500">Time</div>
                  <div className="font-medium">{task.time}</div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Priority</span>
              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(task.priority)}`}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Status</span>
              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(task.status)}`}>
                {task.status.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </span>
            </div>

            {task.category && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Category</span>
                <span className="text-sm font-medium text-gray-900">{task.category}</span>
              </div>
            )}

            {task.assignee && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Assigned to</span>
                <div className="flex items-center space-x-2">
                  <User size={16} className="text-gray-400" />
                  <span className="text-sm font-medium text-gray-900">
                    {getEmployeeRole(task.assignee)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveCalendar;