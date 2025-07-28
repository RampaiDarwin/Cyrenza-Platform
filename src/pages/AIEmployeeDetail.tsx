import React from 'react';
import { useParams } from 'react-router-dom';

export const AIEmployeeDetail: React.FC = () => {
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">AI Employee Details</h2>
        <button className="btn-secondary">Edit Employee</button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employee Profile */}
        <div className="card">
          <div className="text-center">
            <div className="h-24 w-24 mx-auto rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center mb-4">
              <span className="text-3xl font-bold text-white">SC</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Sarah Chen</h3>
            <p className="text-gray-500">Strategic Analyst</p>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 mt-2">
              Available
            </span>
          </div>
          
          <div className="mt-6 space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-900">Department</h4>
              <p className="text-sm text-gray-600">Strategy</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900">Specialization</h4>
              <p className="text-sm text-gray-600">Business Strategy, Market Analysis</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900">Success Rate</h4>
              <p className="text-sm text-gray-600">96%</p>
            </div>
          </div>
        </div>
        
        {/* Details and Performance */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Tasks</h3>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Strategic Analysis Task {i}</p>
                    <p className="text-xs text-gray-500">Completed 2 hours ago</p>
                  </div>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Completed
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Tasks Completed</p>
                <p className="text-2xl font-bold text-primary-600">324</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Avg Response Time</p>
                <p className="text-2xl font-bold text-blue-600">2.3s</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Success Rate</p>
                <p className="text-2xl font-bold text-green-600">96%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">User Rating</p>
                <p className="text-2xl font-bold text-purple-600">4.9/5</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
