import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTaskStore } from '../stores/taskStore';

export const CompactCalendar: React.FC = () => {
  const { getTasksForDate } = useTaskStore();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const navigatePrevious = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const navigateNext = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };
  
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

  const handleCalendarClick = () => {
    navigate('/calendar');
  };

  return (
    <div 
      className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm cursor-pointer hover:shadow-md transition-shadow duration-200"
      onClick={handleCalendarClick}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-900">
          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="flex gap-1">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              navigatePrevious();
            }}
            className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              navigateNext();
            }}
            className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
          >
            <ChevronRight className="w-4 h-4" />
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
