import React from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { useTaskManagement } from '@/store/taskManagement';
import {
  CheckCircle2,
  Circle,
  CircleAlert,
  CircleDotDashed,
  CircleX,
} from "lucide-react";
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

const TaskViewPanel: React.FC = () => {
  const { tasks, expandedTasks, expandedSubtasks, toggleTaskExpansion, toggleSubtaskExpansion, updateTask, updateSubtask } = useTaskManagement();

  // Toggle task status
  const toggleTaskStatus = (taskId: string) => {
    const statuses = ['pending', 'in-progress', 'completed', 'need-help', 'failed'];
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const currentIndex = statuses.indexOf(task.status);
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];
    updateTask(taskId, { status: nextStatus as any, updatedAt: new Date() });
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
    <div className="w-full max-w-4xl">
      <motion.div 
        className="bg-white border-gray-200 rounded-lg border shadow overflow-hidden mx-auto"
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
                <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Start Working</h3>
                <p className="text-gray-600">Send a message to begin your first task</p>
              </motion.div>
            ) : (
              <ul className="space-y-1 overflow-hidden">
                {tasks.map((task, index) => {
                  const isExpanded = expandedTasks.includes(task.id);
                  const isCompleted = task.status === "completed";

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
                          </div>
                        </motion.div>
                      </motion.div>

                      {/* Subtasks - staggered */}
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
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </div>
        </LayoutGroup>
      </motion.div>
    </div>
  );
};

export default TaskViewPanel;
