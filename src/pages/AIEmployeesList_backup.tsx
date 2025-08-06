import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Activity, Clock, Star, ChevronRight } from 'lucide-react';

// AI Employees data
const AI_EMPLOYEES = [
  {
    id: 'strategic-analyst',
    name: 'Cy Strategic Analyst',
    role: 'Strategic Business Analyst',
    department: 'Strategy',
    specializations: ['Strategic Planning', 'Market Analysis', 'Competitive Intelligence', 'Business Model Innovation', 'Risk Assessment'],
    status: 'available' as const,
    avatar: '🎯',
    color: 'blue',
    stats: {
      tasksCompleted: 127,
      avgResponseTime: '2.1s',
      successRate: 96.5,
      userRating: 4.8
    }
  },
  {
    id: 'marketing-specialist',
    name: 'Cy Marketing Specialist',
    role: 'Marketing Intelligence Specialist',
    department: 'Marketing',
    specializations: ['Digital Marketing Strategy', 'Customer Segmentation', 'Brand Positioning', 'Marketing Analytics', 'Campaign Optimization'],
    status: 'busy' as const,
    avatar: '📈',
    color: 'purple',
    stats: {
      tasksCompleted: 98,
      avgResponseTime: '1.8s',
      successRate: 94.2,
      userRating: 4.9
    }
  },
  {
    id: 'operations-manager',
    name: 'Cy Operations',
    role: 'Operations Excellence Manager',
    department: 'Operations',
    specializations: ['Process Optimization', 'Supply Chain Management', 'Quality Assurance', 'Resource Planning', 'Performance Metrics'],
    status: 'available' as const,
    avatar: '⚙️',
    color: 'green',
    stats: {
      tasksCompleted: 156,
      avgResponseTime: '2.5s',
      successRate: 98.1,
      userRating: 4.7
    }
  },
  {
    id: 'data-analyst',
    name: 'Cy Data Analyst',
    role: 'Senior Data Analyst',
    department: 'Analytics',
    specializations: ['Data Mining', 'Statistical Analysis', 'Predictive Modeling', 'Data Visualization', 'Business Intelligence'],
    status: 'available' as const,
    avatar: '📊',
    color: 'orange',
    stats: {
      tasksCompleted: 203,
      avgResponseTime: '3.2s',
      successRate: 97.3,
      userRating: 4.8
    }
  },
  {
    id: 'innovation-consultant',
    name: 'Cy Innovations',
    role: 'Innovation Strategy Consultant',
    department: 'Innovation',
    specializations: ['Innovation Strategy', 'Technology Assessment', 'R&D Planning', 'Emerging Trends Analysis', 'Digital Transformation'],
    status: 'available' as const,
    avatar: '💡',
    color: 'indigo',
    stats: {
      tasksCompleted: 89,
      avgResponseTime: '2.8s',
      successRate: 95.7,
      userRating: 4.9
    }
  }
];

export const AIEmployeesList = () => {
  const navigate = useNavigate();
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  const departments = ['all', 'Strategy', 'Marketing', 'Operations', 'Analytics', 'Innovation'];

  const filteredEmployees = selectedDepartment === 'all' 
    ? AI_EMPLOYEES 
    : AI_EMPLOYEES.filter(emp => emp.department === selectedDepartment);

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-50 border-blue-200 text-blue-700',
      purple: 'bg-purple-50 border-purple-200 text-purple-700',
      green: 'bg-green-50 border-green-200 text-green-700',
      orange: 'bg-orange-50 border-orange-200 text-orange-700',
      indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'busy':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'offline':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Meet Your AI Team</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Each AI employee brings specialized skills and expertise to help you accomplish your goals. 
              Select an employee to access their dedicated workspace.
            </p>
          </div>

          {/* Department Filter */}
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDepartment(dept)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  selectedDepartment === dept
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {dept === 'all' ? 'All Departments' : dept}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Employees Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEmployees.map((employee) => (
            <div
              key={employee.id}
              onClick={() => navigate(`/workspace/${employee.id}`)}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-300 transition-all duration-200 cursor-pointer group"
            >
              {/* Employee Header */}
              <div className={`${getColorClasses(employee.color)} rounded-t-lg p-6 border-b`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-4xl">{employee.avatar}</div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(employee.status)}`}>
                      {employee.status}
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{employee.name}</h3>
                  <p className="text-sm text-gray-600">{employee.role}</p>
                  <p className="text-xs text-gray-500 mt-1">{employee.department}</p>
                </div>
              </div>

              {/* Specializations */}
              <div className="p-6 border-b border-gray-100">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Specializations</h4>
                <div className="flex flex-wrap gap-2">
                  {employee.specializations.slice(0, 3).map((spec, index) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                    >
                      {spec}
                    </span>
                  ))}
                  {employee.specializations.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                      +{employee.specializations.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Performance Stats */}
              <div className="p-6">
                <h4 className="text-sm font-medium text-gray-900 mb-4">Performance</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Tasks Done</span>
                      <span className="font-semibold">{employee.stats.tasksCompleted}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Response</span>
                      <span className="font-semibold">{employee.stats.avgResponseTime}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Success</span>
                      <span className="font-semibold text-green-600">{employee.stats.successRate}%</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Rating</span>
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                        <span className="font-semibold">{employee.stats.userRating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="px-6 pb-6">
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Open Workspace
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredEmployees.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
            <p className="text-gray-600">Try selecting a different department filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIEmployeesList;
