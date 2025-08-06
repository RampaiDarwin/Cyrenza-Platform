import React, { useState } from 'react';
import { 
  Send, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical,
  Star,
  Archive,
  Trash2,
  Reply,
  Forward,
  Paperclip,
  Smile,
  Phone,
  Video
} from 'lucide-react';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

interface Message {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  isStarred: boolean;
  hasAttachment: boolean;
  category: 'inbox' | 'sent' | 'draft' | 'archived';
  priority: 'high' | 'medium' | 'low';
}

interface Conversation {
  id: string;
  participant: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
  avatar?: string;
}

const messages: Message[] = [
  {
    id: '1',
    sender: 'Cy Strategic Analyst',
    recipient: 'You',
    subject: 'Project Update Required',
    content: 'Hi, I need the latest project status report for the client meeting tomorrow. Could you please send it by end of day?',
    timestamp: '2025-01-15T14:30:00Z',
    isRead: false,
    isStarred: true,
    hasAttachment: false,
    category: 'inbox',
    priority: 'high'
  },
  {
    id: '2',
    sender: 'Mike Johnson',
    recipient: 'You',
    subject: 'Team Meeting Notes',
    content: 'Attached are the notes from today\'s team meeting. Please review and let me know if I missed anything important.',
    timestamp: '2025-01-15T11:15:00Z',
    isRead: true,
    isStarred: false,
    hasAttachment: true,
    category: 'inbox',
    priority: 'medium'
  },
  {
    id: '3',
    sender: 'You',
    recipient: 'Development Team',
    subject: 'New Feature Deployment',
    content: 'The new analytics feature has been successfully deployed to production. Please test and report any issues.',
    timestamp: '2025-01-15T09:45:00Z',
    isRead: true,
    isStarred: false,
    hasAttachment: false,
    category: 'sent',
    priority: 'medium'
  },
  {
    id: '4',
    sender: 'Emma Wilson',
    recipient: 'You',
    subject: 'Budget Approval Needed',
    content: 'Could you please review and approve the Q1 budget proposal? The deadline is approaching fast.',
    timestamp: '2025-01-14T16:20:00Z',
    isRead: false,
    isStarred: false,
    hasAttachment: true,
    category: 'inbox',
    priority: 'high'
  }
];

const conversations: Conversation[] = [
  {
    id: '1',
    participant: 'AI Development Team',
    lastMessage: 'The new model is performing really well in testing...',
    timestamp: '2025-01-15T15:42:00Z',
    unreadCount: 3,
    isOnline: true
  },
  {
    id: '2',
    participant: 'Cy Strategic Analyst',
    lastMessage: 'Thanks for the quick response on the project update',
    timestamp: '2025-01-15T14:30:00Z',
    unreadCount: 0,
    isOnline: true
  },
  {
    id: '3',
    participant: 'Product Team',
    lastMessage: 'Let\'s schedule a review meeting for next week',
    timestamp: '2025-01-15T13:15:00Z',
    unreadCount: 1,
    isOnline: false
  },
  {
    id: '4',
    participant: 'Emma Wilson',
    lastMessage: 'Perfect, I\'ll get back to you with feedback',
    timestamp: '2025-01-14T16:20:00Z',
    unreadCount: 0,
    isOnline: false
  }
];

export const Messages: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'messages' | 'chat'>('messages');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('inbox');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         message.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         message.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || message.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: 'inbox', name: 'Inbox', count: messages.filter(m => m.category === 'inbox').length },
    { id: 'sent', name: 'Sent', count: messages.filter(m => m.category === 'sent').length },
    { id: 'draft', name: 'Drafts', count: messages.filter(m => m.category === 'draft').length },
    { id: 'archived', name: 'Archived', count: messages.filter(m => m.category === 'archived').length },
  ];

  // Dropdown options
  const categoryOptions = categories.map(category => ({
    value: category.id,
    label: `${category.name} (${category.count})`
  }));

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getPriorityColor = (priority: Message['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleMessageAction = (action: string, messageId: string) => {
    console.log(`${action} message:`, messageId);
    // TODO: Implement message actions
  };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      console.log('Sending message:', newMessage);
      setNewMessage('');
      // TODO: Implement send message logic
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Messages</h2>
          <p className="text-sm text-gray-600">Communicate with your team and AI employees</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-md p-0.5">
            <button
              onClick={() => setActiveTab('messages')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                activeTab === 'messages'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Messages
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                activeTab === 'chat'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Chat
            </button>
          </div>
          <button className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-xs">
            <Plus className="h-3 w-3" />
            Compose
          </button>
        </div>
      </div>

      {activeTab === 'messages' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Message List */}
          <div className="lg:col-span-1 space-y-3">
            {/* Search and Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-3 w-3" />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
                />
              </div>
              
              <div className="flex items-center gap-1.5">
                <Filter className="h-3 w-3 text-gray-400" />
                <InlineDropdown
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  options={categoryOptions}
                  placeholder="Select Category"
                  className="flex-1 text-xs"
                />
              </div>
            </div>

            {/* Message Items */}
            <div className="space-y-1.5">
              {filteredMessages.map((message) => (
                <div
                  key={message.id}
                  onClick={() => setSelectedMessage(message)}
                  className={`p-3 border rounded-md cursor-pointer transition-colors hover:bg-gray-50 ${
                    selectedMessage?.id === message.id ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
                  } ${!message.isRead ? 'bg-blue-50 border-blue-200' : ''}`}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="font-medium text-gray-900 text-xs">{message.sender}</div>
                      {message.isStarred && <Star className="h-3 w-3 text-yellow-500 fill-current" />}
                      {message.hasAttachment && <Paperclip className="h-3 w-3 text-gray-400" />}
                    </div>
                    <div className="text-xs text-gray-500">{formatDate(message.timestamp)}</div>
                  </div>
                  <div className="text-xs font-medium text-gray-900 mb-1 line-clamp-1">
                    {message.subject}
                  </div>
                  <div className="text-xs text-gray-600 line-clamp-2">
                    {message.content}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium capitalize ${getPriorityColor(message.priority)}`}>
                      {message.priority}
                    </span>
                    {!message.isRead && (
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Message Detail */}
          <div className="lg:col-span-2">
            {selectedMessage ? (
              <div className="bg-white rounded-md border border-gray-200 p-3 h-full">
                {/* Message Header */}
                <div className="border-b border-gray-200 pb-3 mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-gray-900">{selectedMessage.subject}</h3>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMessageAction('star', selectedMessage.id)}
                        className={`p-1.5 rounded-md transition-colors ${
                          selectedMessage.isStarred
                            ? 'text-yellow-500 bg-yellow-50'
                            : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handleMessageAction('archive', selectedMessage.id)}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                      >
                        <Archive className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => handleMessageAction('delete', selectedMessage.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md transition-colors">
                        <MoreVertical className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <div>
                      <span className="font-medium">{selectedMessage.sender}</span>
                      <span className="mx-1">to</span>
                      <span>{selectedMessage.recipient}</span>
                    </div>
                    <div>{formatDate(selectedMessage.timestamp)}</div>
                  </div>
                </div>

                {/* Message Content */}
                <div className="flex-1 mb-4">
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed text-xs">{selectedMessage.content}</p>
                  </div>
                </div>

                {/* Reply Actions */}
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors text-xs">
                      <Reply className="h-3 w-3" />
                      Reply
                    </button>
                    <button className="flex items-center gap-1.5 px-2.5 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors text-xs">
                      <Forward className="h-3 w-3" />
                      Forward
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-md border border-gray-200 p-3 h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="text-gray-400 mb-3">
                    <Send className="h-8 w-8 mx-auto" />
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">Select a message</h3>
                  <p className="text-xs text-gray-500">Choose a message from the list to view its contents</p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Chat Interface */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          {/* Chat List */}
          <div className="lg:col-span-1 space-y-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 h-3 w-3" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
              />
            </div>

            <div className="space-y-1.5">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className="p-2.5 border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="relative">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 font-medium text-xs">
                          {conversation.participant.charAt(0)}
                        </span>
                      </div>
                      {conversation.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-gray-900 truncate text-xs">{conversation.participant}</div>
                        <div className="text-xs text-gray-500">{formatDate(conversation.timestamp)}</div>
                      </div>
                      <div className="text-xs text-gray-600 truncate">{conversation.lastMessage}</div>
                      {conversation.unreadCount > 0 && (
                        <div className="mt-1">
                          <span className="inline-flex items-center justify-center w-4 h-4 bg-gray-900 text-white text-xs rounded-full">
                            {conversation.unreadCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-md border border-gray-200 h-80 flex flex-col">
              {/* Chat Header */}
              <div className="border-b border-gray-200 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-gray-600 font-medium text-xs">T</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 text-xs">Team Chat</div>
                      <div className="text-xs text-gray-500">5 members online</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
                      <Phone className="h-3 w-3" />
                    </button>
                    <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
                      <Video className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-3 overflow-y-auto">
                <div className="text-center text-gray-500 text-xs">
                  Start a conversation with your team
                </div>
              </div>

              {/* Message Input */}
              <div className="border-t border-gray-200 p-3">
                <div className="flex items-center gap-2">
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
                    <Paperclip className="h-3 w-3" />
                  </button>
                  <input
                    type="text"
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent text-xs"
                  />
                  <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md transition-colors">
                    <Smile className="h-3 w-3" />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="p-1.5 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
