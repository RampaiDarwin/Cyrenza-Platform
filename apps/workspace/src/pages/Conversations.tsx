import React from 'react';

export const Conversations: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Conversations</h2>
        <button className="btn-primary">New Conversation</button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversation List */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Conversations</h3>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center">
                  <span className="text-sm font-bold text-white">A{i}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">AI Employee {i}</p>
                  <p className="text-xs text-gray-500">Last message preview...</p>
                </div>
                <div className="text-xs text-gray-400">2m</div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Chat Area */}
        <div className="lg:col-span-2 card">
          <div className="flex flex-col h-96">
            <div className="flex-1 p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-500 text-center">Select a conversation to start chatting</p>
            </div>
            <div className="mt-4">
              <input
                type="text"
                placeholder="Type your message..."
                className="input-field"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
