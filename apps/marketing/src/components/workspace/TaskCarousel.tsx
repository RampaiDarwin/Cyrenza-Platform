import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Calendar, Clock, MessageCircle, Download, RotateCcw, User, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/router/routes';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Tooltip } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useWorkspace } from '@/store/workspace';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'in-progress' | 'pending' | 'not-started';
  priority: 'high' | 'medium' | 'low';
  progress: number;
  aiEmployee: string;
  createdAt: string;
  tags: string[];
  toolsUsed?: string[]; // Array of tool IDs that were used for this task
  originalPrompt?: string; // The original prompt used to create this task
}

interface TaskCarouselProps {
  tasks: TaskItem[];
  hideLabels?: boolean; // New prop to hide status and priority labels
}

export const TaskCarousel: React.FC<TaskCarouselProps> = ({ tasks, hideLabels = false }) => {
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [rerunningTaskId, setRerunningTaskId] = useState<string | null>(null);
  const navigate = useNavigate();
  
  // Get workspace functions for task rerun
  const { rerunTaskFromChat } = useWorkspace();

  // Tool logo mapping - Only Cyrenza integrations
  const toolLogos: Record<string, string> = {
    // Standard integrations
    'google-sheets': 'https://upload.wikimedia.org/wikipedia/commons/3/30/Google_Sheets_logo_%282014-2020%29.svg',
    'google-docs': 'https://upload.wikimedia.org/wikipedia/commons/0/01/Google_Docs_logo_%282014-2020%29.svg',
    'google-drive': 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg',
    'google-calendar': 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg',
    'gmail': 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg',
    'notion': 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
    'slack': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/slack/slack-original.svg',
    'zapier': 'https://logo.clearbit.com/zapier.com',
    // Enterprise Fortune 500 tools
    'market-research': 'https://logo.clearbit.com/bloomberg.com',
    'regulatory-analysis': 'https://logo.clearbit.com/thomson-reuters.com',
    'competitive-intelligence': 'https://logo.clearbit.com/gartner.com',
    'innovation-framework': 'https://logo.clearbit.com/mckinsey.com',
    'ai-analysis': 'https://logo.clearbit.com/palantir.com',
    'revenue-modeling': 'https://logo.clearbit.com/salesforce.com',
    'statistical-modeling': 'https://logo.clearbit.com/sas.com',
    'monte-carlo': 'https://logo.clearbit.com/matlab.com',
    'predictive-analytics': 'https://logo.clearbit.com/tableau.com',
    'process-mapping': 'https://logo.clearbit.com/microsoft.com',
    'sap-integration': 'https://logo.clearbit.com/sap.com',
    'workflow-automation': 'https://logo.clearbit.com/servicenow.com',
    'campaign-strategy': 'https://logo.clearbit.com/adobe.com',
    'global-localization': 'https://logo.clearbit.com/google.com',
    'brand-analytics': 'https://logo.clearbit.com/nielsen.com',
    'risk-assessment': 'https://logo.clearbit.com/deloitte.com',
    'security-analysis': 'https://logo.clearbit.com/crowdstrike.com',
    'compliance-framework': 'https://logo.clearbit.com/pwc.com'
  };

    useEffect(() => {
    if (!carouselApi) {
      return;
    }
    const updateSelection = () => {
      setCanScrollPrev(carouselApi.canScrollPrev());
      setCanScrollNext(carouselApi.canScrollNext());
    };

    carouselApi.on('select', updateSelection);
    updateSelection();

    return () => {
      carouselApi.off('select', updateSelection);
    };
  }, [carouselApi]);

  // Handle task rerun
  const handleRerun = async (task: TaskItem) => {
    if (!task.originalPrompt) {
      console.warn('No original prompt found for task:', task.id);
      return;
    }

    try {
      setRerunningTaskId(task.id);
      
      console.log(' Rerunning task:', task.title);
      console.log('📝 Original prompt:', task.originalPrompt);
      console.log('👤 AI Employee:', task.aiEmployee);
      
      // Start the regular rerun process
      await rerunTaskFromChat(
        task.originalPrompt,
        task.aiEmployee,
        [] // No attachments for rerun
      );
      
      console.log(' Task rerun initiated successfully');
      
    } catch (error) {
      console.error(' Failed to rerun task:', error);
    } finally {
      setRerunningTaskId(null);
    }
  };

  // Handle navigation to workspace for demo landing (both play and re-run)
  const handleViewTask = (task: TaskItem) => {
    console.log(' TaskCarousel: Navigating to workspace with demo task:', task.id);
    navigate(`${ROUTES.WORKSPACE}?taskId=${task.id}&action=run&autoExecute=true`);
  };

  // Handle navigation to workspace for task rerun from demo landing
  const handleRerunInWorkspace = (task: TaskItem) => {
    console.log(' TaskCarousel: Navigating to workspace for task rerun:', task.id);
    navigate(`${ROUTES.WORKSPACE}?taskId=${task.id}&action=rerun&autoExecute=true`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'pending':
      case 'not-started':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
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

  return (
    <div className="space-y-3">
      {/* Header with navigation controls - hidden when hideLabels is true */}
            <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => carouselApi?.scrollPrev()}
          disabled={!canScrollPrev}
          className="h-8 w-8 p-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => carouselApi?.scrollNext()}
          disabled={!canScrollNext}
          className="h-8 w-8 p-0"
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Carousel */}
      <div className="w-full">
        <Carousel
          setApi={setCarouselApi}
          opts={{
            align: "start",
            loop: false,
            breakpoints: {
              "(max-width: 768px)": {
                dragFree: true,
              },
            },
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {tasks.map((task, index) => (
              <CarouselItem key={task.id} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                >
                  {hideLabels ? (
                    // No popover for demo landing - just the card content
                    <div className="bg-gray-50 rounded-md border border-gray-200 p-3 hover:shadow-sm transition-all duration-200 h-full">
                      {/* Task Image with Cyrenza Logo for demo */}
                      <div className="flex aspect-[3/2] overflow-hidden rounded-lg mb-3">
                        <div className="flex-1 bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center relative">
                          {/* Cyrenza Logo */}
                          <div className="w-16 h-16 flex items-center justify-center">
                            <img 
                              src={CyrenzaLogo}
                              alt="Cyrenza"
                              className="w-14 h-14 object-contain"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Priority and Status Badges */}
                      {!hideLabels && (
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(task.status)}`}>
                            {task.status.replace('-', ' ')}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded font-medium ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                      )}

                      {/* Task Content */}
                      <div className="mb-2">
                        <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">{task.title}</h3>
                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-2">{task.description}</p>
                      </div>

                      {/* AI Employee */}
                      <div className="mb-2">
                        <Tooltip content={`Assigned to ${task.aiEmployee}`}>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-gray-200 rounded-full flex items-center justify-center">
                              <User className="w-2 h-2 text-gray-500" />
                            </div>
                            <span className="text-xs text-gray-500 font-medium">{task.aiEmployee}</span>
                          </div>
                        </Tooltip>
                      </div>

                      {/* Progress Bar */}
                      {!hideLabels && (
                        <div className="mb-2">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-gray-500">Progress</span>
                            <span className="text-xs font-medium text-gray-900">{task.progress}%</span>
                          </div>
                          <Tooltip content={`${task.progress}% completed - ${task.status === 'completed' ? 'Task finished!' : task.status === 'in-progress' ? 'Currently working on this task' : 'Waiting to start'}`}>
                            <div className="w-full bg-gray-200 rounded-full h-1">
                              <div 
                                className="bg-gray-900 h-1 rounded-full transition-all duration-300"
                                style={{ width: `${task.progress}%` }}
                              />
                            </div>
                          </Tooltip>
                        </div>
                      )}

                      {/* Date and Re-run Button */}
                      <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
                        {!hideLabels && (
                          <>
                            <Tooltip content="Created date">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>2 days ago</span>
                              </div>
                            </Tooltip>
                            <div className="flex items-center gap-2">
                              <Tooltip content="Last updated">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  <span>Updated</span>
                                </div>
                              </Tooltip>
                              {/* Re-run Button - Now directly on card */}
                              <Tooltip content="Re-run this task">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation(); // Prevent popover from opening
                                    handleRerun(task);
                                  }}
                                  disabled={rerunningTaskId === task.id}
                                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                  title="Re-run Task"
                                >
                                  {rerunningTaskId === task.id ? (
                                    <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <RotateCcw className="w-3 h-3 text-gray-600" />
                                  )}
                                </button>
                              </Tooltip>
                            </div>
                          </>
                        )}
                        {hideLabels && (
                          <div className="ml-auto">
                            {/* Play Button for Demo Landing */}
                            <Tooltip content="Run this task in workspace">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation(); // Prevent popover from opening
                                  handleViewTask(task);
                                }}
                                disabled={rerunningTaskId === task.id}
                                className="p-1.5 rounded bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                title="Run Task in Workspace"
                              >
                                {rerunningTaskId === task.id ? (
                                  <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <Play className="w-3 h-3 text-gray-600 fill-gray-600" />
                                )}
                              </button>
                            </Tooltip>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    // Original popover version for regular workspace
                    <Popover>
                      <PopoverTrigger asChild>
                        <div className="bg-gray-50 rounded-md border border-gray-200 p-3 hover:shadow-sm transition-all duration-200 cursor-pointer h-full">
                          {/* Task Image with Tool Logos - Cyrenza logo + integration tools used */}
                          <div className="flex aspect-[3/2] overflow-hidden rounded-lg mb-3">
                            <div className="flex-1 bg-gradient-to-br from-gray-100 to-gray-200 flex flex-col items-center justify-center relative">
                              {/* Main AI Icon */}
                              <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center opacity-60 mb-2">
                                <User className="w-6 h-6 text-gray-500" />
                              </div>
                              
                              {/* Tools Used - Small logos below Cyrenza logo */}
                              {task.toolsUsed && task.toolsUsed.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap justify-center max-w-full">
                                  {task.toolsUsed.slice(0, 4).map((toolId) => (
                                    <div key={toolId} className="w-5 h-5 rounded bg-white border border-gray-300 flex items-center justify-center shadow-sm">
                                      <img 
                                        src={toolLogos[toolId]}
                                        alt={toolId.replace('-', ' ')}
                                        className="w-3 h-3 object-contain"
                                        onError={(e) => {
                                          const target = e.target as HTMLImageElement;
                                          target.style.display = 'none';
                                          target.nextElementSibling!.textContent = toolId.charAt(0).toUpperCase();
                                          (target.nextElementSibling as HTMLElement).classList.remove('hidden');
                                        }}
                                      />
                                      <span className="text-xs text-gray-600 font-medium hidden">{toolId.charAt(0).toUpperCase()}</span>
                                    </div>
                                  ))}
                                  {task.toolsUsed.length > 4 && (
                                    <div className="w-5 h-5 rounded bg-white border border-gray-300 flex items-center justify-center shadow-sm">
                                      <span className="text-xs text-gray-600 font-medium">+{task.toolsUsed.length - 4}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Priority and Status Badges */}
                          {!hideLabels && (
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(task.status)}`}>
                                {task.status.replace('-', ' ')}
                              </span>
                              <span className={`text-xs px-2 py-0.5 rounded font-medium ${getPriorityColor(task.priority)}`}>
                                {task.priority}
                              </span>
                            </div>
                          )}

                          {/* Task Content */}
                          <div className="mb-2">
                            <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">{task.title}</h3>
                            <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-2">{task.description}</p>
                          </div>

                          {/* AI Employee */}
                          <div className="mb-2">
                            <Tooltip content={`Assigned to ${task.aiEmployee}`}>
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-gray-200 rounded-full flex items-center justify-center">
                                  <User className="w-2 h-2 text-gray-500" />
                                </div>
                                <span className="text-xs text-gray-500 font-medium">{task.aiEmployee}</span>
                              </div>
                            </Tooltip>
                          </div>

                          {/* Progress Bar */}
                          {!hideLabels && (
                            <div className="mb-2">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-medium text-gray-500">Progress</span>
                                <span className="text-xs font-medium text-gray-900">{task.progress}%</span>
                              </div>
                              <Tooltip content={`${task.progress}% completed - ${task.status === 'completed' ? 'Task finished!' : task.status === 'in-progress' ? 'Currently working on this task' : 'Waiting to start'}`}>
                                <div className="w-full bg-gray-200 rounded-full h-1">
                                  <div 
                                    className="bg-gray-900 h-1 rounded-full transition-all duration-300"
                                    style={{ width: `${task.progress}%` }}
                                  />
                                </div>
                              </Tooltip>
                            </div>
                          )}

                          {/* Date and Re-run Button */}
                          <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
                            {!hideLabels && (
                              <>
                                <Tooltip content="Created date">
                                  <div className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    <span>2 days ago</span>
                                  </div>
                                </Tooltip>
                                <div className="flex items-center gap-2">
                                  <Tooltip content="Last updated">
                                    <div className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      <span>Updated</span>
                                    </div>
                                  </Tooltip>
                                  {/* Re-run Button - Now directly on card */}
                                  <Tooltip content="Re-run this task">
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation(); // Prevent popover from opening
                                        handleRerun(task);
                                      }}
                                      disabled={rerunningTaskId === task.id}
                                      className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                      title="Re-run Task"
                                    >
                                      {rerunningTaskId === task.id ? (
                                        <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
                                      ) : (
                                        <RotateCcw className="w-3 h-3 text-gray-600" />
                                      )}
                                    </button>
                                  </Tooltip>
                                </div>
                              </>
                            )}
                            {hideLabels && (
                              <div className="ml-auto">
                                {/* Re-run Button - Navigate to workspace for demo landing */}
                                <Tooltip content="Re-run this task in workspace">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation(); // Prevent popover from opening
                                      handleRerunInWorkspace(task); // Navigate to workspace for rerun
                                    }}
                                    disabled={rerunningTaskId === task.id}
                                    className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                    title="Re-run Task in Workspace"
                                  >
                                    {rerunningTaskId === task.id ? (
                                      <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                      <RotateCcw className="w-3 h-3 text-gray-600" />
                                    )}
                                  </button>
                                </Tooltip>
                              </div>
                            )}
                          </div>
                        </div>
                      </PopoverTrigger>
                      <PopoverContent className="w-96 p-0" align="start" sideOffset={8}>
                        <div className="p-6">
                          {/* Header Section */}
                          <div className="mb-6">
                            <h3 className="text-xl font-semibold text-gray-900 mb-2 leading-tight">{task.title}</h3>
                            <p className="text-sm text-gray-600 leading-relaxed">{task.description}</p>
                          </div>
                          
                          {/* Status Cards */}
                          <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-gray-50 rounded-lg p-3">
                              <div className="text-xs font-medium text-gray-500 mb-1">Status</div>
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                                {task.status.replace('-', ' ')}
                              </span>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3">
                              <div className="text-xs font-medium text-gray-500 mb-1">Priority</div>
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${getPriorityColor(task.priority)}`}>
                                {task.priority}
                              </span>
                            </div>
                          </div>

                          {/* AI Employee Assignment */}
                          <div className="bg-blue-50 rounded-lg p-4 mb-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <div className="text-xs font-medium text-blue-600 uppercase tracking-wide">Assigned to</div>
                                <div className="text-sm font-semibold text-blue-900">{task.aiEmployee}</div>
                              </div>
                            </div>
                          </div>

                          {/* Progress Indicator */}
                          <div className="mb-6">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-700">Progress</span>
                              <span className="text-sm font-medium text-gray-900">{task.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                style={{ width: `${task.progress}%` }}
                              />
                            </div>
                          </div>

                          {/* Tags */}
                          {task.tags && task.tags.length > 0 && (
                            <div className="mb-6">
                              <div className="text-sm font-medium text-gray-700 mb-2">Tags</div>
                              <div className="flex flex-wrap gap-2">
                                {task.tags.map((tag, tagIndex) => (
                                  <span key={tagIndex} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Action Buttons - Larger and Better Spaced */}
                          <div className="space-y-3">
                            {/* Primary Action */}
                            <button className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-3.5 px-4 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
                              <Play className="w-4 h-4" />
                              View Task Details
                            </button>
                            
                            {/* Secondary Actions */}
                            <div className="grid grid-cols-2 gap-3">
                              <button className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                                <MessageCircle className="w-4 h-4" />
                                Chat History
                              </button>
                              <button className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                                <Download className="w-4 h-4" />
                                Download
                              </button>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </motion.div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </div>
  );
};
