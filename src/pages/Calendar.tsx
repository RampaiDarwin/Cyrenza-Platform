import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarIcon,
  PlusIcon,
  FunnelIcon,
  ViewColumnsIcon,
  BellIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { CalendarDemo } from '../components/CalendarDemo';
import { CreateTaskModal } from '../components/ui/CreateTaskModal';
import { InteractiveCalendar } from '../components/InteractiveCalendar';

export const Calendar: React.FC = () => {
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [showFilters, setShowFilters] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showInteractiveCalendar, setShowInteractiveCalendar] = useState(false);

  const handleScheduleMeeting = () => {
    // For now, show the main calendar interface
    setShowInteractiveCalendar(true);
  };

  const handleBlockTime = () => {
    // Open task creation modal for time blocking
    setShowCreateTaskModal(true);
  };

  const handleSetReminder = () => {
    alert('Reminder functionality coming soon!');
  };

  const handleCreateTask = (taskData: any) => {
    console.log('Creating task/event:', taskData);
    setShowCreateTaskModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-tertiary text-gray-900">Calendar</h1>
          <p className="text-body-small text-gray-600">
            Manage your schedule, events, and deadlines
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 rounded-md p-0.5">
            <button
              onClick={() => setViewMode('month')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'month'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'week'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'day'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Day
            </button>
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
          >
            <FunnelIcon className="h-3 w-3" />
            <span className="text-xs font-medium">Filters</span>
          </button>

          <button className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-xs">
            <PlusIcon className="h-3 w-3" />
            Add Event
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="bg-white rounded-md border border-gray-200 p-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Category
              </label>
              <select className="w-full px-2 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs">
                <option value="">All Categories</option>
                <option value="meeting">Meetings</option>
                <option value="task">Tasks</option>
                <option value="deadline">Deadlines</option>
                <option value="personal">Personal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select className="w-full px-2 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs">
                <option value="">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Assignee
              </label>
              <select className="w-full px-2 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs">
                <option value="">All Assignees</option>
                <option value="me">Me</option>
                <option value="team">Team</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </div>

            <div className="flex items-end">
              <button className="w-full px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-xs">
                Clear Filters
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Calendar Component */}
      <div className="bg-white rounded-md border border-gray-200 shadow-sm">
        <CalendarDemo />
      </div>

      {/* Calendar Stats and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Upcoming Events */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Upcoming Events</h3>
          <div className="space-y-2">
            <div className="flex items-start gap-2 p-2 rounded-md hover:bg-gray-50 transition-colors">
              <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-medium text-gray-900">Team Meeting</h4>
                <p className="text-xs text-gray-500">Today at 2:00 PM</p>
                <p className="text-xs text-gray-600 mt-0.5">Weekly sync and project updates</p>
              </div>
            </div>

            <div className="flex items-start gap-2 p-2 rounded-md hover:bg-gray-50 transition-colors">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-medium text-gray-900">Project Review</h4>
                <p className="text-xs text-gray-500">July 30 at 10:00 AM</p>
                <p className="text-xs text-gray-600 mt-0.5">Review completed milestones</p>
              </div>
            </div>

            <div className="flex items-start gap-2 p-2 rounded-md hover:bg-gray-50 transition-colors">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-medium text-gray-900">Client Presentation</h4>
                <p className="text-xs text-gray-500">August 5 at 3:00 PM</p>
                <p className="text-xs text-gray-600 mt-0.5">Present Q3 progress to stakeholders</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <button 
              onClick={handleScheduleMeeting}
              className="w-full flex items-center gap-2 p-2 text-left rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <PlusIcon className="h-4 w-4 text-gray-400" />
              <div>
                <p className="text-xs font-medium text-gray-900">Schedule Meeting</p>
                <p className="text-xs text-gray-500">Create a new meeting event</p>
              </div>
            </button>

            <button 
              onClick={handleBlockTime}
              className="w-full flex items-center gap-2 p-2 text-left rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <CalendarIcon className="h-4 w-4 text-gray-400" />
              <div>
                <p className="text-xs font-medium text-gray-900">Block Time</p>
                <p className="text-xs text-gray-500">Reserve time for focused work</p>
              </div>
            </button>

            <button 
              onClick={handleSetReminder}
              className="w-full flex items-center gap-2 p-2 text-left rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <ViewColumnsIcon className="h-4 w-4 text-gray-400" />
              <div>
                <p className="text-xs font-medium text-gray-900">Set Reminder</p>
                <p className="text-xs text-gray-500">Create a reminder notification</p>
              </div>
            </button>
          </div>
        </div>

        {/* Calendar Stats */}
        <div className="bg-white rounded-md border border-gray-200 p-3">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Calendar Stats</h3>
          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-600">Events this week</span>
              <span className="text-sm font-semibold text-gray-900">12</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-600">Meetings today</span>
              <span className="text-sm font-semibold text-gray-900">3</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-600">Upcoming deadlines</span>
              <span className="text-sm font-semibold text-red-600">2</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-600">Free time today</span>
              <span className="text-sm font-semibold text-green-600">4h 30m</span>
            </div>

            <div className="pt-2 border-t border-gray-200">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600">Productivity score</span>
                <span className="font-semibold text-blue-600">87%</span>
              </div>
              <div className="mt-1.5 bg-gray-200 rounded-full h-1.5">
                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '87%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Calendar Modal */}
      {showInteractiveCalendar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Interactive Calendar</h2>
              <button
                onClick={() => setShowInteractiveCalendar(false)}
                className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <InteractiveCalendar />
            </div>
          </div>
        </div>
      )}

      {/* Create Task/Event Modal */}
      <CreateTaskModal
        isOpen={showCreateTaskModal}
        onClose={() => setShowCreateTaskModal(false)}
        onCreateTask={handleCreateTask}
      />
    </div>
  );
};
