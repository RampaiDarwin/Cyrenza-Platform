import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, Users } from 'lucide-react';
import { getInitials } from '../utils';

interface AIEmployee {
  id: string;
  name: string;
  role: string;
  department: string;
  color: string;
  status: 'available' | 'busy' | 'offline';
  specializations: string[];
  tasksCompleted: number;
  successRate: number;
  avgResponseTime: string;
}

export const AIEmployeesList = () => {
  const navigate = useNavigate();
  const [selectedDepartment, setSelectedDepartment] = useState('All');

  const departments = ['All', 'Strategy', 'Marketing', 'Operations', 'Data & Analytics', 'Innovation'];
  
  const employees: AIEmployee[] = [
    {
      id: 'strategic-analyst',
      name: 'Cy Strategic Analyst',
      role: 'Strategic Analyst',
      department: 'Strategy',
      color: 'blue',
      status: 'available',
      specializations: ['Business Strategy', 'Market Analysis', 'Competitive Intelligence'],
      tasksCompleted: 342,
      successRate: 96,
      avgResponseTime: '2.3s'
    },
    {
      id: 'marketing-specialist',
      name: 'Cy Marketing Specialist',
      role: 'Marketing Specialist',
      department: 'Marketing',
      color: 'green',
      status: 'available',
      specializations: ['Digital Campaigns', 'Content Strategy', 'Brand Management'],
      tasksCompleted: 278,
      successRate: 94,
      avgResponseTime: '1.8s'
    },
    {
      id: 'operations',
      name: 'Cy Operations',
      role: 'Operations Manager',
      department: 'Operations',
      color: 'purple',
      status: 'busy',
      specializations: ['Process Optimization', 'Workflow Design', 'Efficiency Analysis'],
      tasksCompleted: 456,
      successRate: 98,
      avgResponseTime: '1.2s'
    },
    {
      id: 'data-analyst',
      name: 'Cy Data Analyst',
      role: 'Data Analyst',
      department: 'Data & Analytics',
      color: 'orange',
      status: 'available',
      specializations: ['Data Mining', 'Statistical Analysis', 'Business Intelligence'],
      tasksCompleted: 398,
      successRate: 97,
      avgResponseTime: '2.1s'
    },
    {
      id: 'innovations',
      name: 'Cy Innovations',
      role: 'Innovation Consultant',
      department: 'Innovation',
      color: 'pink',
      status: 'available',
      specializations: ['Technology Research', 'Innovation Strategy', 'Future Trends'],
      tasksCompleted: 187,
      successRate: 95,
      avgResponseTime: '3.1s'
    }
  ];

  const filteredEmployees = selectedDepartment === 'All' 
    ? employees 
    : employees.filter(emp => emp.department === selectedDepartment);

  const getStatusColor = (status: AIEmployee['status']) => {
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

  const getAvatarColor = (color: string) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-600';
      case 'green':
        return 'bg-green-600';
      case 'purple':
        return 'bg-purple-600';
      case 'orange':
        return 'bg-orange-600';
      case 'pink':
        return 'bg-pink-600';
      default:
        return 'bg-gray-600';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Employees</h1>
          <p className="text-gray-600 mt-1">
            Meet your AI workforce. Each employee specializes in different areas to help your business grow.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-primary flex items-center gap-2">
            <Plus size={16} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Department Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-3">
        <div className="flex flex-wrap gap-2">
          {departments.map((department) => (
            <button
              key={department}
              onClick={() => setSelectedDepartment(department)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                selectedDepartment === department
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {department}
            </button>
          ))}
        </div>
      </div>

      {/* AI Employees Grid - More compact */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEmployees.map((employee) => (
          <div
            key={employee.id}
            onClick={() => navigate('/ai-employees')}
            className="bg-white rounded-lg border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer group"
          >
            {/* Employee Header - Compact */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-full ${getAvatarColor(employee.color)} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-sm font-semibold text-white">
                    {getInitials(employee.name)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-gray-900 truncate">{employee.name}</h3>
                  <p className="text-sm text-gray-600 truncate">{employee.role}</p>
                  <p className="text-xs text-gray-500">{employee.department}</p>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(employee.status)}`}>
                    {employee.status}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                </div>
              </div>
            </div>

            {/* Specializations - More compact */}
            <div className="p-4 border-b border-gray-100">
              <h4 className="text-xs font-medium text-gray-700 mb-2">Specializations</h4>
              <div className="flex flex-wrap gap-1">
                {employee.specializations.slice(0, 2).map((spec, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded border"
                  >
                    {spec}
                  </span>
                ))}
                {employee.specializations.length > 2 && (
                  <span className="px-2 py-1 bg-gray-50 text-gray-500 text-xs rounded border">
                    +{employee.specializations.length - 2}
                  </span>
                )}
              </div>
            </div>

            {/* Performance Metrics - Compact */}
            <div className="p-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-base font-bold text-gray-900">{employee.tasksCompleted}</p>
                  <p className="text-xs text-gray-500">Tasks</p>
                </div>
                <div>
                  <p className="text-base font-bold text-green-600">{employee.successRate}%</p>
                  <p className="text-xs text-gray-500">Success</p>
                </div>
                <div>
                  <p className="text-base font-bold text-blue-600">{employee.avgResponseTime}</p>
                  <p className="text-xs text-gray-500">Response</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No employees message */}
      {filteredEmployees.length === 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <div className="text-gray-400 mb-4">
            <Users size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No employees found</h3>
          <p className="text-gray-600">
            No AI employees match the selected department filter. Try selecting a different department.
          </p>
        </div>
      )}
    </div>
  );
};

export default AIEmployeesList;
