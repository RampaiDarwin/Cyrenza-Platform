import React from 'react';
import { useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';

export const TaskDetail: React.FC = () => {
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="heading-secondary text-gray-900">Task Details</h2>
          {id && <p className="text-body-small text-gray-500 mt-1">Task ID: {id}</p>}
        </div>
        <div className="space-x-2">
          <button className="btn-secondary">Edit Task</button>
          <button className="btn-primary">Mark Complete</button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h3 className="heading-quaternary text-gray-900 mb-4">Strategic Market Analysis</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-label text-gray-900">Description</h4>
                <p className="text-body-small text-gray-600 mt-1">
                  Conduct a comprehensive analysis of the competitive landscape 
                  in the SaaS market, focusing on AI-powered solutions. Include 
                  market trends, competitor positioning, and strategic recommendations.
                </p>
              </div>
              <div>
                <h4 className="text-label text-gray-900">Requirements</h4>
                <ul className="text-body-small text-gray-600 mt-1 list-disc list-inside space-y-1">
                  <li>Market size and growth projections</li>
                  <li>Competitor analysis (top 5 players)</li>
                  <li>SWOT analysis</li>
                  <li>Strategic recommendations</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="card">
            <h3 className="heading-quaternary text-gray-900 mb-4">Progress Updates</h3>
            <div className="space-y-3">
              {[
                { time: '2 hours ago', message: 'Started market research phase', status: 'completed' },
                { time: '1 hour ago', message: 'Collected competitor data', status: 'completed' },
                { time: '30 min ago', message: 'Beginning analysis phase', status: 'in-progress' },
              ].map((update, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <div className={`h-3 w-3 rounded-full mt-1 ${
                    update.status === 'completed' ? 'bg-green-400' : 'bg-blue-400'
                  }`} />
                  <div>
                    <p className="text-body-small text-gray-900">{update.message}</p>
                    <p className="text-caption text-gray-500">{update.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Task Sidebar */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="heading-tertiary text-gray-900 mb-4">Task Details</h3>
            <div className="space-y-3">
              <div>
                <p className="text-body-small text-secondary-content">Status</p>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-caption font-medium bg-blue-100 text-blue-800">
                  In Progress
                </span>
              </div>
              <div>
                <p className="text-body-small text-secondary-content">Priority</p>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-caption font-medium bg-yellow-100 text-yellow-800">
                  High
                </span>
              </div>
              <div>
                <p className="text-body-small text-secondary-content">Assigned To</p>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center">
                    <span className="text-caption font-bold text-white">CS</span>
                  </div>
                  <p className="text-body-small text-gray-900">Cy Strategic Analyst</p>
                </div>
              </div>
              <div>
                <p className="text-body-small text-secondary-content">Due Date</p>
                <p className="text-body-small text-gray-900">Tomorrow, 5:00 PM</p>
              </div>
              <div>
                <p className="text-body-small text-secondary-content">Created</p>
                <p className="text-body-small text-gray-900">Yesterday, 2:30 PM</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <h3 className="heading-tertiary text-gray-900 mb-4">Files</h3>
            <div className="space-y-2">
              {['market-data.csv', 'competitor-analysis.pdf'].map((file, i) => (
                <div key={i} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                  <div className="h-8 w-8 bg-gray-200 rounded flex items-center justify-center">
                    <FileText className="w-4 h-4 text-gray-600" />
                  </div>
                  <span className="text-body-small text-gray-700">{file}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
