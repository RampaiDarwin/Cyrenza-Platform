import React, { useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { useTaskManagement } from '@/store/taskManagement';
import {
  CheckCircle2,
  Circle,
  CircleAlert,
  CircleDotDashed,
  CircleX,
  Pause,
  StopCircle,
  Eye,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  MessageCircle,
  Send,
  X,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';
import AIChatBar from './AIChatBar';

interface TaskViewPanelProps {
  onSendMessage?: (message: string) => void;
  disabled?: boolean;
  isProcessing?: boolean;
}

const TaskViewPanel: React.FC<TaskViewPanelProps> = ({ 
  onSendMessage, 
  disabled = false, 
  isProcessing = false 
}) => {
  const { tasks, expandedTasks, expandedSubtasks, toggleTaskExpansion, toggleSubtaskExpansion, updateTask, updateSubtask } = useTaskManagement();
  const [reviewingTask, setReviewingTask] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [chattingWithTask, setChattingWithTask] = useState<string | null>(null);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [expandedSubtaskGroups, setExpandedSubtaskGroups] = useState<Set<string>>(new Set());
  const [typingTasks, setTypingTasks] = useState<Set<string>>(new Set());

  // Toggle subtask group expansion
  const toggleSubtaskGroup = (taskId: string) => {
    setExpandedSubtaskGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  // Handle chat expand toggle
  const handleChatExpandToggle = () => {
    setIsChatExpanded(!isChatExpanded);
  };
  const [taskChatHistory, setTaskChatHistory] = useState<Record<string, Array<{
    id: string;
    message: string;
    sender: 'user' | 'ai';
    timestamp: Date;
  }>>>({});

  // Toggle task status with review workflow
  const toggleTaskStatus = (taskId: string) => {
    const statuses = ['pending', 'in-progress', 'completed', 'need-help', 'failed'];
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const currentIndex = statuses.indexOf(task.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    
    // If task is moving to completed, trigger review workflow
    if (nextStatus === 'completed') {
      setReviewingTask(taskId);
      return;
    }
    
    updateTask(taskId, { status: nextStatus as any, updatedAt: new Date() });
  };

  // Handle task interruption (pause/stop)
  const handleTaskInterruption = (taskId: string, action: 'pause' | 'stop') => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    if (action === 'pause') {
      updateTask(taskId, { status: 'need-help', updatedAt: new Date() });
    } else if (action === 'stop') {
      updateTask(taskId, { status: 'failed', updatedAt: new Date() });
    }
  };

  // Handle review completion
  const handleReviewComplete = (taskId: string, approved: boolean) => {
    if (approved) {
      updateTask(taskId, { status: 'completed', updatedAt: new Date() });
    } else {
      updateTask(taskId, { status: 'need-help', updatedAt: new Date() });
    }
    setReviewingTask(null);
    setFeedback('');
  };

    // Handle task restart
  const handleTaskRestart = (taskId: string) => {
    updateTask(taskId, { 
      status: 'pending', 
      updatedAt: new Date() 
    });
  };

  // Handle mid-task chat
  const handleSendChatMessage = (taskId: string) => {
    if (!chatMessage.trim()) return;
    
    const newMessage = {
      id: Date.now().toString(),
      message: chatMessage,
      sender: 'user' as const,
      timestamp: new Date()
    };
    
    setTaskChatHistory(prev => ({
      ...prev,
      [taskId]: [...(prev[taskId] || []), newMessage]
    }));
    
    const currentMessage = chatMessage;
    setChatMessage('');
    
    // Show typing indicator
    setTypingTasks(prev => new Set(prev).add(taskId));
    
    // Simulate AI response with context-aware messages
    setTimeout(() => {
      const task = tasks.find(t => t.id === taskId);
      const userMessage = currentMessage.toLowerCase();
      
      let aiResponse = "I understand. Let me adjust my approach accordingly.";
      
      // Context-aware responses
      if (userMessage.includes('progress') || userMessage.includes('status')) {
        aiResponse = `I'm currently ${Math.floor(Math.random() * 40 + 30)}% complete with "${task?.title}". Making steady progress on the key requirements.`;
      } else if (userMessage.includes('help') || userMessage.includes('stuck')) {
        aiResponse = "I appreciate your guidance! Could you provide more specific direction on how you'd like me to proceed?";
      } else if (userMessage.includes('fast') || userMessage.includes('quick')) {
        aiResponse = "I'll prioritize speed while maintaining quality. Estimated completion in the next 15-20 minutes.";
      } else if (userMessage.includes('careful') || userMessage.includes('detail')) {
        aiResponse = "Understood. I'll take extra care with the details and double-check my work before proceeding.";
      } else if (userMessage.includes('stop') || userMessage.includes('pause')) {
        aiResponse = "I'll pause my current work. Just let me know when you'd like me to resume or if you need any updates.";
      } else if (userMessage.includes('change') || userMessage.includes('different')) {
        aiResponse = "I can definitely adjust my approach. What specific changes would you like me to make?";
      }
      
      // Remove typing indicator and add response
      setTypingTasks(prev => {
        const newSet = new Set(prev);
        newSet.delete(taskId);
        return newSet;
      });
      
      const aiResponseObj = {
        id: (Date.now() + 1).toString(),
        message: aiResponse,
        sender: 'ai' as const,
        timestamp: new Date()
      };
      
      setTaskChatHistory(prev => ({
        ...prev,
        [taskId]: [...(prev[taskId] || []), aiResponseObj]
      }));
    }, 1200 + Math.random() * 800); // Vary response time naturally
  };

  // Toggle chat interface
  const toggleTaskChat = (taskId: string) => {
    setChattingWithTask(chattingWithTask === taskId ? null : taskId);
  };

  // Toggle subtask status
  const toggleSubtaskStatus = (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    const subtask = task?.subtasks.find(s => s.id === subtaskId);
    if (!subtask) return;
    
    const newStatus = subtask.status === "completed" ? "pending" : "completed";
    updateSubtask(taskId, subtaskId, { status: newStatus as any, updatedAt: new Date() });
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <motion.div 
        className="bg-white border-gray-200 rounded-lg border shadow overflow-hidden"
        initial={{ opacity: 0, y: 10 }}
        animate={{ 
          opacity: 1, 
          y: 0,
          transition: {
            duration: 0.3,
            ease: [0.2, 0.65, 0.3, 0.9]
          }
        }}
      >
        <LayoutGroup>
          <div className="p-4 overflow-hidden">
            {tasks.length === 0 ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center py-16"
              >
                <div className="flex justify-center mb-6">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      duration: 0.4,
                      ease: [0.2, 0.65, 0.3, 0.9] 
                    }}
                  >
                    <img 
                      src={cyrenzaLogo} 
                      alt="Cyrenza" 
                      className="h-16 w-16 opacity-60 hover:opacity-80 transition-opacity duration-200"
                    />
                  </motion.div>
                </div>
                <h3 className="text-2xl font-semibold tracking-tight text-gray-900 mb-2">Ready to Start Working</h3>
                <p className="text-lg leading-relaxed tracking-tight text-gray-600 mb-8">Send a message to begin your first task</p>
                
                {/* Centered Chat Bar for Empty State */}
                <div className="max-w-2xl mx-auto">
                  <AIChatBar 
                    onSendMessage={onSendMessage}
                    disabled={disabled}
                    placeholder={isProcessing ? "AI is processing your request..." : "What can I help you with today?"}
                    isExpanded={isChatExpanded}
                    onExpandToggle={handleChatExpandToggle}
                    taskCreated={false}
                  />
                </div>
              </motion.div>
            ) : (
              <div className="space-y-6">
                {/* Task List */}
                <ul className="space-y-1 overflow-hidden">
                  {tasks.map((task, index) => {
                    const isExpanded = expandedTasks.includes(task.id);
                    const isCompleted = task.status === "completed";
                    const subtasksExpanded = expandedSubtaskGroups.has(task.id);

                    return (
                      <motion.li
                        key={task.id}
                        className={` ${index !== 0 ? "mt-1 pt-2" : ""} `}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      >
                        {/* Task row */}
                        <motion.div 
                          className="group flex items-center px-3 py-1.5 rounded-md"
                          whileHover={{ 
                            backgroundColor: "rgba(0,0,0,0.03)",
                            transition: { duration: 0.2 }
                          }}
                        >
                          <motion.div
                            className="mr-2 flex-shrink-0 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTaskStatus(task.id);
                            }}
                            whileTap={{ scale: 0.9 }}
                            whileHover={{ scale: 1.1 }}
                          >
                            <AnimatePresence mode="wait">
                              <motion.div
                                key={task.status}
                                initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                                transition={{
                                  duration: 0.2,
                                  ease: [0.2, 0.65, 0.3, 0.9]
                                }}
                              >
                                {task.status === "completed" ? (
                                  <CheckCircle2 className="h-4.5 w-4.5 text-green-500" />
                                ) : task.status === "in-progress" ? (
                                  <CircleDotDashed className="h-4.5 w-4.5 text-blue-500" />
                                ) : task.status === "need-help" ? (
                                  <CircleAlert className="h-4.5 w-4.5 text-yellow-500" />
                                ) : task.status === "failed" ? (
                                  <CircleX className="h-4.5 w-4.5 text-red-500" />
                                ) : (
                                  <Circle className="text-gray-400 h-4.5 w-4.5" />
                                )}
                              </motion.div>
                            </AnimatePresence>
                          </motion.div>

                          <motion.div
                            className="flex min-w-0 flex-grow cursor-pointer items-center justify-between"
                            onClick={() => toggleTaskExpansion(task.id)}
                          >
                            <div className="mr-2 flex-1 truncate">
                              <span
                                className={`${isCompleted ? "text-gray-500 line-through" : ""}`}
                              >
                                {task.title}
                              </span>
                            </div>

                            <div className="flex flex-shrink-0 items-center space-x-2 text-xs">
                              {task.dependencies && task.dependencies.length > 0 && (
                                <div className="flex items-center mr-2">
                                  <div className="flex flex-wrap gap-1">
                                    {task.dependencies.map((dep, idx) => (
                                      <motion.span
                                        key={idx}
                                        className="bg-gray-200 text-gray-700 rounded px-1.5 py-0.5 text-[10px] font-medium shadow-sm"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{
                                          duration: 0.2,
                                          delay: idx * 0.05
                                        }}
                                        whileHover={{ 
                                          y: -1, 
                                          backgroundColor: "rgba(0,0,0,0.1)",
                                          transition: { duration: 0.2 } 
                                        }}
                                      >
                                        {dep}
                                      </motion.span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <motion.span
                                className={`rounded px-1.5 py-0.5 ${
                                  task.status === "completed"
                                    ? "bg-green-100 text-green-700"
                                    : task.status === "in-progress"
                                      ? "bg-blue-100 text-blue-700"
                                      : task.status === "need-help"
                                        ? "bg-yellow-100 text-yellow-700"
                                        : task.status === "failed"
                                          ? "bg-red-100 text-red-700"
                                          : "bg-gray-100 text-gray-600"
                                }`}
                                key={task.status}
                                initial={{ scale: 1 }}
                                animate={{ scale: [1, 1.08, 1] }}
                                transition={{ duration: 0.35 }}
                              >
                                {task.status.replace('-', ' ')}
                              </motion.span>

                              {/* Subtasks indicator */}
                              {task.subtasks.length > 0 && (
                                <motion.button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSubtaskGroup(task.id);
                                  }}
                                  className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  title={`${subtasksExpanded ? 'Hide' : 'Show'} subtasks`}
                                >
                                  {subtasksExpanded ? (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  )}
                                </motion.button>
                              )}

                              {/* Task Control Buttons */}
                              <div className="flex items-center gap-1 ml-2">
                                {task.status === 'in-progress' && (
                                  <>
                                    <motion.button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleTaskChat(task.id);
                                      }}
                                      className="p-1 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      title="Chat with AI Employee"
                                    >
                                      <MessageCircle className="h-3.5 w-3.5" />
                                    </motion.button>
                                    
                                    <motion.button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleTaskInterruption(task.id, 'pause');
                                      }}
                                      className="p-1 rounded hover:bg-yellow-100 text-yellow-600"
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      title="Pause Task"
                                    >
                                      <Pause className="h-3 w-3" />
                                    </motion.button>
                                    <motion.button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleTaskInterruption(task.id, 'stop');
                                      }}
                                      className="p-1 rounded hover:bg-red-100 text-red-600"
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      title="Stop Task"
                                    >
                                      <StopCircle className="h-3 w-3" />
                                    </motion.button>
                                  </>
                                )}
                                
                                {(task.status === 'need-help' || task.status === 'failed') && (
                                  <motion.button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTaskRestart(task.id);
                                    }}
                                    className="p-1 rounded hover:bg-blue-100 text-blue-600"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    title="Restart Task"
                                  >
                                    <RotateCcw className="h-3 w-3" />
                                  </motion.button>
                                )}
                                
                                {task.status === 'completed' && (
                                  <motion.button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setReviewingTask(task.id);
                                    }}
                                    className="p-1 rounded hover:bg-green-100 text-green-600"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    title="Review Task"
                                  >
                                    <Eye className="h-3 w-3" />
                                  </motion.button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        </motion.div>

                        {/* Enhanced Subtasks Display */}
                        <AnimatePresence mode="wait">
                          {subtasksExpanded && task.subtasks.length > 0 && (
                            <motion.div 
                              className="relative overflow-hidden bg-gray-50 rounded-lg mx-3 mt-2 mb-1"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              layout
                            >
                              <div className="p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="text-sm font-medium text-gray-700">
                                    Subtasks ({task.subtasks.filter(s => s.status === 'completed').length}/{task.subtasks.length} completed)
                                  </h4>
                                  <div className="w-20 bg-gray-200 rounded-full h-1.5">
                                    <div 
                                      className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                                      style={{ 
                                        width: `${(task.subtasks.filter(s => s.status === 'completed').length / task.subtasks.length) * 100}%` 
                                      }}
                                    />
                                  </div>
                                </div>
                                
                                <ul className="space-y-1">
                                  {task.subtasks.map((subtask) => {
                                    const subtaskKey = `${task.id}-${subtask.id}`;
                                    const isSubtaskExpanded = expandedSubtasks[subtaskKey];

                                    return (
                                      <motion.li
                                        key={subtask.id}
                                        className="group flex flex-col bg-white rounded border border-gray-200 p-2"
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                                        layout
                                      >
                                        <motion.div 
                                          className="flex flex-1 items-center rounded-md"
                                          whileHover={{ 
                                            backgroundColor: "rgba(0,0,0,0.02)",
                                            transition: { duration: 0.2 }
                                          }}
                                          layout
                                        >
                                          <motion.div
                                            className="mr-2 flex-shrink-0 cursor-pointer"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              toggleSubtaskStatus(task.id, subtask.id);
                                            }}
                                            whileTap={{ scale: 0.9 }}
                                            whileHover={{ scale: 1.1 }}
                                            layout
                                          >
                                            <AnimatePresence mode="wait">
                                              <motion.div
                                                key={subtask.status}
                                                initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                                exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                                                transition={{
                                                  duration: 0.2,
                                                  ease: [0.2, 0.65, 0.3, 0.9]
                                                }}
                                              >
                                                {subtask.status === "completed" ? (
                                                  <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                                                ) : subtask.status === "in-progress" ? (
                                                  <CircleDotDashed className="h-3.5 w-3.5 text-blue-500" />
                                                ) : subtask.status === "need-help" ? (
                                                  <CircleAlert className="h-3.5 w-3.5 text-yellow-500" />
                                                ) : subtask.status === "failed" ? (
                                                  <CircleX className="h-3.5 w-3.5 text-red-500" />
                                                ) : (
                                                  <Circle className="text-gray-400 h-3.5 w-3.5" />
                                                )}
                                              </motion.div>
                                            </AnimatePresence>
                                          </motion.div>

                                          <div className="flex-1 flex items-center justify-between">
                                            <span
                                              className={`cursor-pointer text-sm ${subtask.status === "completed" ? "text-gray-500 line-through" : ""}`}
                                              onClick={() => toggleSubtaskExpansion(task.id, subtask.id)}
                                            >
                                              {subtask.title}
                                            </span>
                                            
                                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                              subtask.status === "completed" ? "bg-green-100 text-green-700" :
                                              subtask.status === "in-progress" ? "bg-blue-100 text-blue-700" :
                                              subtask.status === "need-help" ? "bg-yellow-100 text-yellow-700" :
                                              subtask.status === "failed" ? "bg-red-100 text-red-700" :
                                              "bg-gray-100 text-gray-600"
                                            }`}>
                                              {subtask.status.replace('-', ' ')}
                                            </span>
                                          </div>
                                        </motion.div>

                                        <AnimatePresence mode="wait">
                                          {isSubtaskExpanded && (
                                            <motion.div 
                                              className="text-gray-500 mt-2 pt-2 border-t border-gray-200 text-xs overflow-hidden"
                                              initial={{ opacity: 0, height: 0 }}
                                              animate={{ opacity: 1, height: "auto" }}
                                              exit={{ opacity: 0, height: 0 }}
                                              transition={{ duration: 0.25 }}
                                              layout
                                            >
                                              <p className="py-1">{subtask.description}</p>
                                              {subtask.tools && subtask.tools.length > 0 && (
                                                <div className="mt-0.5 mb-1 flex flex-wrap items-center gap-1.5">
                                                  <span className="text-gray-500 font-medium">
                                                    MCP Servers:
                                                  </span>
                                                  <div className="flex flex-wrap gap-1">
                                                    {subtask.tools.map((tool, idx) => (
                                                      <motion.span
                                                        key={idx}
                                                        className="bg-purple-100 text-purple-700 rounded px-1.5 py-0.5 text-[10px] font-medium shadow-sm"
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ 
                                                          opacity: 1, 
                                                          y: 0,
                                                          transition: {
                                                            duration: 0.2,
                                                            delay: idx * 0.05
                                                          }
                                                        }}
                                                        whileHover={{ 
                                                          y: -1, 
                                                          backgroundColor: "rgba(0,0,0,0.1)",
                                                          transition: { duration: 0.2 } 
                                                        }}
                                                      >
                                                        {tool}
                                                      </motion.span>
                                                    ))}
                                                  </div>
                                                </div>
                                              )}
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </motion.li>
                                    );
                                  })}
                                </ul>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Standard Subtasks - keep existing for detailed view */}
                        <AnimatePresence mode="wait">
                          {isExpanded && task.subtasks.length > 0 && (
                            <motion.div 
                              className="relative overflow-hidden"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              layout
                            >
                              {/* Vertical connecting line aligned with task icon */}
                              <div className="absolute top-0 bottom-0 left-[20px] border-l-2 border-dashed border-gray-300" />
                              <ul className="border-gray-200 mt-1 mr-2 mb-1.5 ml-3 space-y-0.5">
                                {task.subtasks.map((subtask) => {
                                  const subtaskKey = `${task.id}-${subtask.id}`;
                                  const isSubtaskExpanded = expandedSubtasks[subtaskKey];

                                  return (
                                    <motion.li
                                      key={subtask.id}
                                      className="group flex flex-col py-0.5 pl-6"
                                      onClick={() =>
                                        toggleSubtaskExpansion(task.id, subtask.id)
                                      }
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ type: "spring", stiffness: 500, damping: 25 }}
                                      layout
                                    >
                                      <motion.div 
                                        className="flex flex-1 items-center rounded-md p-1"
                                        whileHover={{ 
                                          backgroundColor: "rgba(0,0,0,0.03)",
                                          transition: { duration: 0.2 }
                                        }}
                                        layout
                                      >
                                        <motion.div
                                          className="mr-2 flex-shrink-0 cursor-pointer"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleSubtaskStatus(task.id, subtask.id);
                                          }}
                                          whileTap={{ scale: 0.9 }}
                                          whileHover={{ scale: 1.1 }}
                                          layout
                                        >
                                          <AnimatePresence mode="wait">
                                            <motion.div
                                              key={subtask.status}
                                              initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                                              animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                              exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                                              transition={{
                                                duration: 0.2,
                                                ease: [0.2, 0.65, 0.3, 0.9]
                                              }}
                                            >
                                              {subtask.status === "completed" ? (
                                                <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                                              ) : subtask.status === "in-progress" ? (
                                                <CircleDotDashed className="h-3.5 w-3.5 text-blue-500" />
                                              ) : subtask.status === "need-help" ? (
                                                <CircleAlert className="h-3.5 w-3.5 text-yellow-500" />
                                              ) : subtask.status === "failed" ? (
                                                <CircleX className="h-3.5 w-3.5 text-red-500" />
                                              ) : (
                                                <Circle className="text-gray-400 h-3.5 w-3.5" />
                                              )}
                                            </motion.div>
                                          </AnimatePresence>
                                        </motion.div>

                                        <span
                                          className={`cursor-pointer text-sm ${subtask.status === "completed" ? "text-gray-500 line-through" : ""}`}
                                        >
                                          {subtask.title}
                                        </span>
                                      </motion.div>

                                      <AnimatePresence mode="wait">
                                        {isSubtaskExpanded && (
                                          <motion.div 
                                            className="text-gray-500 border-gray-300 mt-1 ml-1.5 border-l border-dashed pl-5 text-xs overflow-hidden"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            transition={{ duration: 0.25 }}
                                            layout
                                          >
                                            <p className="py-1">{subtask.description}</p>
                                            {subtask.tools && subtask.tools.length > 0 && (
                                              <div className="mt-0.5 mb-1 flex flex-wrap items-center gap-1.5">
                                                <span className="text-gray-500 font-medium">
                                                  MCP Servers:
                                                </span>
                                                <div className="flex flex-wrap gap-1">
                                                  {subtask.tools.map((tool, idx) => (
                                                    <motion.span
                                                      key={idx}
                                                      className="bg-purple-100 text-purple-700 rounded px-1.5 py-0.5 text-[10px] font-medium shadow-sm"
                                                      initial={{ opacity: 0, y: -5 }}
                                                      animate={{ 
                                                        opacity: 1, 
                                                        y: 0,
                                                        transition: {
                                                          duration: 0.2,
                                                          delay: idx * 0.05
                                                        }
                                                      }}
                                                      whileHover={{ 
                                                        y: -1, 
                                                        backgroundColor: "rgba(0,0,0,0.1)",
                                                        transition: { duration: 0.2 } 
                                                      }}
                                                    >
                                                      {tool}
                                                    </motion.span>
                                                  ))}
                                                </div>
                                              </div>
                                            )}
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </motion.li>
                                  );
                                })}
                              </ul>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Mid-task Chat Interface */}
                        <AnimatePresence mode="wait">
                          {chattingWithTask === task.id && (
                            <motion.div 
                              className="relative overflow-hidden bg-gradient-to-r from-card to-muted border border-border rounded-lg mx-2 mt-2"
                              initial={{ opacity: 0, height: 0, y: -10 }}
                              animate={{ height: "auto", opacity: 1, y: 0 }}
                              exit={{ height: 0, opacity: 0, y: -10 }}
                              transition={{ duration: 0.3, ease: "easeInOut" }}
                              layout
                            >
                              {/* Chat Header */}
                              <div className="flex items-center justify-between p-3 border-b border-border bg-muted">
                                <div className="flex items-center space-x-2">
                                  <MessageCircle className="h-4 w-4 text-primary" />
                                  <span className="text-sm font-medium text-foreground">
                                    Chat with AI Employee
                                  </span>
                                  <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                                </div>
                                <button
                                  onClick={() => setChattingWithTask(null)}
                                  className="text-muted-foreground hover:text-primary transition-colors"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>

                              {/* Chat Messages */}
                              <div className="max-h-48 overflow-y-auto p-3 space-y-2">
                                {(taskChatHistory[task.id] || []).map((chat) => (
                                  <motion.div
                                    key={chat.id}
                                    className={`flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    <div className={`max-w-[80%] p-2 rounded-lg text-sm ${
                                      chat.sender === 'user' 
                                        ? 'bg-primary text-primary-foreground' 
                                        : 'bg-white text-gray-800 border border-gray-200'
                                    }`}>
                                      {chat.message}
                                    </div>
                                  </motion.div>
                                ))}

                                {/* Typing Indicator */}
                                {typingTasks.has(task.id) && (
                                  <motion.div
                                    className="flex justify-start"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                  >
                                    <div className="bg-white text-gray-800 border border-gray-200 p-2 rounded-lg text-sm">
                                      <div className="flex space-x-1">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                                
                                {taskChatHistory[task.id]?.length === 0 || !taskChatHistory[task.id] ? (
                                  <div className="text-center py-4">
                                    <p className="text-sm text-gray-600 mb-2">
                                      Start a conversation with your AI employee
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      Ask questions, provide guidance, or request updates
                                    </p>
                                  </div>
                                ) : null}
                              </div>

                              {/* Chat Input */}
                              <div className="p-3 border-t border-border bg-background">
                                <div className="flex space-x-2">
                                  <input
                                    type="text"
                                    value={chatMessage}
                                    onChange={(e) => setChatMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSendChatMessage(task.id);
                                      }
                                    }}
                                    placeholder="Type your message..."
                                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  />
                                  <motion.button
                                    onClick={() => handleSendChatMessage(task.id)}
                                    disabled={!chatMessage.trim()}
                                    className={`px-3 py-2 rounded-md transition-colors ${
                                      chatMessage.trim()
                                        ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    }`}
                                    whileHover={chatMessage.trim() ? { scale: 1.05 } : {}}
                                    whileTap={chatMessage.trim() ? { scale: 0.95 } : {}}
                                  >
                                    <Send className="h-4 w-4" />
                                  </motion.button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </LayoutGroup>
      </motion.div>

      {/* Review Modal */}
      <AnimatePresence>
        {reviewingTask && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <Eye className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">Review Task</h3>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-3">
                  For critical tasks, we provide review workflows and human oversight options to ensure quality meets your standards.
                </p>
                <p className="text-sm font-medium text-gray-900 mb-2">
                  Task: {tasks.find(t => t.id === reviewingTask)?.title}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feedback (optional)
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md text-sm resize-none"
                  rows={3}
                  placeholder="Provide feedback or additional instructions..."
                />
              </div>

              <div className="flex gap-3">
                <motion.button
                  onClick={() => handleReviewComplete(reviewingTask, true)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Approve
                </motion.button>
                
                <motion.button
                  onClick={() => handleReviewComplete(reviewingTask, false)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ThumbsDown className="h-4 w-4" />
                  Needs Changes
                </motion.button>
                
                <motion.button
                  onClick={() => {
                    setReviewingTask(null);
                    setFeedback('');
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cancel
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TaskViewPanel;
