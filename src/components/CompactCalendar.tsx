import React from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTaskStore } from '../stores/taskStore';

export const CompactCalendar: React.FC = () => {
  const { getTasksForDate } = useTaskStore();
  const currentDate = new Date();
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  // Get today's tasks
  const todayTasks = getTasksForDate(currentDate);

  const days = [];
  
  // Empty cells for days before the first day of the month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-6"></div>);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dayTasks = getTasksForDate(date);
    const isToday = day === currentDate.getDate();
    
    days.push(
      <div key={day} className={`h-6 flex items-center justify-center text-xs relative ${isToday ? 'bg-blue-100 rounded-sm' : ''}`}>
        <span className={`${isToday ? 'font-bold text-blue-600' : 'text-gray-600'}`}>
          {day}
        </span>
        {dayTasks.length > 0 && (
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1">
          <Calendar size={14} className="text-gray-600" />
          <h3 className="text-sm font-semibold text-gray-900">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
        </div>
        <div className="flex items-center gap-0.5">
          <button className="p-0.5 hover:bg-gray-100 rounded">
            <ChevronLeft size={12} className="text-gray-600" />
          </button>
          <button className="p-0.5 hover:bg-gray-100 rounded">
            <ChevronRight size={12} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <div key={index} className="h-5 flex items-center justify-center text-xs font-medium text-gray-400">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {days}
      </div>

      {/* Today's events */}
      <div className="mt-3 pt-2 border-t border-gray-100">
        <div className="text-xs text-gray-600 mb-1">Today's Tasks ({todayTasks.length})</div>
        <div className="space-y-1 max-h-16 overflow-y-auto">
          {todayTasks.slice(0, 3).map(task => (
            <div key={task.id} className="flex items-center gap-1">
              <div className={`w-1.5 h-1.5 rounded-full ${
                task.priority === 'critical' ? 'bg-red-500' :
                task.priority === 'high' ? 'bg-orange-500' :
                task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
              }`}></div>
              <span className="text-xs text-gray-700 truncate">{task.title}</span>
              {task.time && (
                <span className="text-xs text-gray-400">@{task.time}</span>
              )}
            </div>
          ))}
          {todayTasks.length === 0 && (
            <p className="text-xs text-gray-500">No tasks scheduled</p>
          )}
          {todayTasks.length > 3 && (
            <p className="text-xs text-gray-500">+{todayTasks.length - 3} more tasks</p>
          )}
        </div>
      </div>
    </div>
  );
};
