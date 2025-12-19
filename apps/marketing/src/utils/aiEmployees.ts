export interface AIEmployee {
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

export const AI_EMPLOYEES: AIEmployee[] = [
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
    specializations: ['Technology Innovation', 'Product Development', 'Market Disruption'],
    tasksCompleted: 267,
    successRate: 95,
    avgResponseTime: '3.1s'
  }
];

// Helper function to get available employees (not busy)
export const getAvailableEmployees = (): AIEmployee[] => {
  return AI_EMPLOYEES.filter(employee => employee.status === 'available');
};

// Helper function to get employee by ID
export const getEmployeeById = (id: string): AIEmployee | undefined => {
  return AI_EMPLOYEES.find(employee => employee.id === id);
};

// Helper function to get employee status color
export const getStatusColor = (status: AIEmployee['status']): string => {
  switch (status) {
    case 'available':
      return 'text-green-500';
    case 'busy':
      return 'text-yellow-500';
    case 'offline':
      return 'text-gray-500';
    default:
      return 'text-gray-500';
  }
};
