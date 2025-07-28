import React from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export const SimpleCalendar: React.FC = () => {
  const currentDate = new Date();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  const events = [
    { day: 28, title: 'Team Meeting', color: 'bg-blue-500' },
    { day: 30, title: 'Project Review', color: 'bg-green-500' },
    { day: 5, title: 'Client Demo', color: 'bg-purple-500' },
  ];

  const days = [];
  
  // Empty cells for days before the first day of the month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-8"></div>);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayEvents = events.filter(event => event.day === day);
    const isToday = day === currentDate.getDate();
    
    days.push(
      <div key={day} className={`h-8 p-1 text-sm relative ${isToday ? 'bg-blue-100 rounded' : ''}`}>
        <span className={`${isToday ? 'font-bold text-blue-600' : 'text-gray-700'}`}>
          {day}
        </span>
        {dayEvents.map((event, index) => (
          <div
            key={index}
            className={`absolute bottom-0 left-1 right-1 h-1 ${event.color} rounded-sm opacity-75`}
            title={event.title}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1 hover:bg-gray-100 rounded">
            <ChevronLeft size={16} className="text-gray-600" />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded">
            <ChevronRight size={16} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="h-8 flex items-center justify-center text-xs font-medium text-gray-500">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-blue-500 rounded-sm"></div>
            <span className="text-gray-600">Meetings</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-sm"></div>
            <span className="text-gray-600">Reviews</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-purple-500 rounded-sm"></div>
            <span className="text-gray-600">Demos</span>
          </div>
        </div>
      </div>
    </div>
  );
};
