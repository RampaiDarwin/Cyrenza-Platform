import { generateFileOutput, downloadFile, type FileOutput } from './fileGeneration';
// import { generateBusinessOutput } from './businessOutputGenerator';
// smartTaskExecutionService removed - not used in workspace

export interface TaskExecutionSubTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  progress: number;
  duration: number;
  details: string[];
  toolsUsed: string[];
  tools?: string[]; // alias for toolsUsed for backward compatibility
  currentDetail?: number; // current detail being processed
  output?: string;
}

export interface TaskExecutionStep {
  id: string;
  title: string;
  description: string;
  duration: number;
  estimatedDuration?: string; // human readable estimated duration
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  progress: number;
  subtasks: TaskExecutionSubTask[];
  currentSubtask?: number; // current subtask being processed
  details: string[];
  toolsUsed: string[];
  tools?: string[]; // alias for toolsUsed for backward compatibility
}

export interface TaskExecutionState {
  taskId: string;
  title: string;
  description: string;
  outputFormat: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  currentStep: number;
  currentSubtask: number;
  totalSteps: number;
  progress: number; // 0-100
  steps: TaskExecutionStep[];
  startTime?: Date;
  endTime?: Date;
  output?: FileOutput;
  error?: string;
  currentActivity: string;
  estimatedTimeRemaining: string;
}

export type TaskExecutionCallback = (state: TaskExecutionState) => void;

class TaskExecutionService {
  private activeExecutions: Map<string, TaskExecutionState> = new Map();
  private callbacks: Map<string, TaskExecutionCallback[]> = new Map();

  // Generate smart, context-aware execution steps
  private getExecutionSteps(_title: string, _description: string): TaskExecutionStep[] {
    // Smart execution service removed - return standard mock steps
    return [
      {
        id: 'analysis',
        title: 'Task Analysis',
        description: 'Analyzing task requirements and planning execution',
        duration: 15000,
        estimatedDuration: '15 seconds',
        status: 'pending',
        progress: 0,
        subtasks: [
          {
            id: 'requirements',
            title: 'Requirements Gathering',
            description: 'Understanding task requirements',
            status: 'pending',
            progress: 0,
            duration: 15000,
            details: ['Analyzing task parameters', 'Setting up execution plan'],
            toolsUsed: ['Task Analyzer']
          }
        ],
        details: [],
        toolsUsed: ['Task Analyzer']
      },
      {
        id: 'execution',
        title: 'Task Execution',
        description: 'Executing the main task logic',
        duration: 30000,
        estimatedDuration: '30 seconds',
        status: 'pending',
        progress: 0,
        subtasks: [
          {
            id: 'processing',
            title: 'Processing',
            description: 'Processing task data',
            status: 'pending',
            progress: 0,
            duration: 30000,
            details: ['Processing data', 'Generating results'],
            toolsUsed: ['Data Processor']
          }
        ],
        details: [],
        toolsUsed: ['Data Processor']
      }
    ];
  }

  async executeTask(
    taskId: string,
    title: string,
    description: string,
    outputFormat: string,
    onProgress?: TaskExecutionCallback
  ): Promise<TaskExecutionState> {
    // Prevent multiple executions of the same task
    if (this.activeExecutions.has(taskId)) {
      return this.activeExecutions.get(taskId)!;
    }

    const steps = this.getExecutionSteps(title, description);

    const initialState: TaskExecutionState = {
      taskId,
      title,
      description,
      outputFormat,
      status: 'running',
      currentStep: 0,
      currentSubtask: 0,
      totalSteps: steps.length,
      progress: 0,
      steps,
      startTime: new Date(),
      currentActivity: 'Initializing task execution...',
      estimatedTimeRemaining: this.calculateEstimatedTime(steps)
    };

    this.activeExecutions.set(taskId, initialState);

    // Register callback
    if (onProgress) {
      if (!this.callbacks.has(taskId)) {
        this.callbacks.set(taskId, []);
      }
      this.callbacks.get(taskId)!.push(onProgress);
    }

    // Start execution
    try {
      const finalState = await this.executeSteps(taskId, steps);
      
      // Generate output
      if (finalState.status === 'completed') {
        const output = await generateFileOutput(
          taskId,
          title,
          outputFormat,
          `${title} completed successfully with detailed analysis and recommendations.`
        );
        finalState.output = output;
      }

      return finalState;
    } catch (error) {
      const errorState = this.activeExecutions.get(taskId)!;
      errorState.status = 'failed';
      errorState.error = error instanceof Error ? error.message : 'Unknown error';
      errorState.endTime = new Date();
      this.notifyCallbacks(taskId, errorState);
      return errorState;
    }
  }

  private async executeSteps(taskId: string, steps: TaskExecutionStep[]): Promise<TaskExecutionState> {
    const state = this.activeExecutions.get(taskId)!;
    
    for (let stepIndex = 0; stepIndex < steps.length; stepIndex++) {
      const step = steps[stepIndex];
      
      // Update current step
      state.currentStep = stepIndex;
      state.currentActivity = step.title;
      state.estimatedTimeRemaining = this.calculateRemainingTime(steps, stepIndex, 0);
      
      // Mark step as in-progress
      step.status = 'in-progress';
      this.notifyCallbacks(taskId, state);

      // Execute subtasks
      for (let subtaskIndex = 0; subtaskIndex < step.subtasks.length; subtaskIndex++) {
        const subtask = step.subtasks[subtaskIndex];
        
        // Update current subtask
        state.currentSubtask = subtaskIndex;
        step.currentSubtask = subtaskIndex;
        state.currentActivity = subtask.title;
        
        // Mark subtask as in-progress
        subtask.status = 'in-progress';
        this.notifyCallbacks(taskId, state);

        // Execute subtask details
        for (let detailIndex = 0; detailIndex < subtask.details.length; detailIndex++) {
          subtask.currentDetail = detailIndex;
          state.currentActivity = subtask.details[detailIndex];
          
          // Update progress within subtask
          subtask.progress = Math.floor((detailIndex / subtask.details.length) * 100);
          
          // Calculate overall progress
          const stepProgress = (stepIndex / steps.length) * 100;
          const subtaskProgress = (subtaskIndex / step.subtasks.length) * (100 / steps.length);
          const detailProgress = (detailIndex / subtask.details.length) * (100 / steps.length / step.subtasks.length);
          state.progress = Math.min(99, Math.floor(stepProgress + subtaskProgress + detailProgress));
          
          this.notifyCallbacks(taskId, state);
          
          // Simulate processing time
          await new Promise(resolve => setTimeout(resolve, subtask.duration / subtask.details.length));
        }
        
        // Complete subtask
        subtask.status = 'completed';
        subtask.progress = 100;
        this.notifyCallbacks(taskId, state);
      }
      
      // Complete step
      step.status = 'completed';
      step.progress = 100;
      
      // Update step progress
      const stepProgress = ((stepIndex + 1) / steps.length) * 100;
      state.progress = Math.min(99, Math.floor(stepProgress));
      
      this.notifyCallbacks(taskId, state);
    }
    
    // Task completed
    state.status = 'completed';
    state.progress = 100;
    state.currentActivity = 'Task completed successfully';
    state.endTime = new Date();
    this.notifyCallbacks(taskId, state);
    
    return state;
  }

  private notifyCallbacks(taskId: string, state: TaskExecutionState) {
    const callbacks = this.callbacks.get(taskId) || [];
    callbacks.forEach(callback => {
      try {
        callback(state);
      } catch (error) {
        console.error('Error in task execution callback:', error);
      }
    });
  }

  private calculateEstimatedTime(steps: TaskExecutionStep[]): string {
    const totalMs = steps.reduce((sum, step) => sum + step.duration, 0);
    const minutes = Math.ceil(totalMs / 60000);
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  }

  private calculateRemainingTime(steps: TaskExecutionStep[], currentStep: number, currentSubtask: number): string {
    let remainingMs = 0;
    
    // Add time for remaining steps
    for (let i = currentStep + 1; i < steps.length; i++) {
      remainingMs += steps[i].duration;
    }
    
    // Add time for remaining subtasks in current step
    if (currentStep < steps.length) {
      const step = steps[currentStep];
      for (let i = currentSubtask + 1; i < step.subtasks.length; i++) {
        remainingMs += step.subtasks[i].duration;
      }
    }
    
    const minutes = Math.ceil(remainingMs / 60000);
    return `${minutes} minute${minutes !== 1 ? 's' : ''} remaining`;
  }

  getExecutionState(taskId: string): TaskExecutionState | null {
    return this.activeExecutions.get(taskId) || null;
  }

  isExecuting(taskId: string): boolean {
    const state = this.activeExecutions.get(taskId);
    return state?.status === 'running';
  }

  subscribe(taskId: string, callback: TaskExecutionCallback): () => void {
    if (!this.callbacks.has(taskId)) {
      this.callbacks.set(taskId, []);
    }
    
    const callbacks = this.callbacks.get(taskId)!;
    callbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    };
  }

  cleanup(taskId: string): void {
    this.activeExecutions.delete(taskId);
    this.callbacks.delete(taskId);
  }

  downloadOutput(taskId: string): boolean {
    const state = this.activeExecutions.get(taskId);
    if (state?.output) {
      downloadFile(state.output);
      return true;
    }
    return false;
  }

  // Get all active executions for debugging
  getActiveExecutions(): Map<string, TaskExecutionState> {
    return new Map(this.activeExecutions);
  }

  // Force stop an execution
  stopExecution(taskId: string): boolean {
    const state = this.activeExecutions.get(taskId);
    if (state && state.status === 'running') {
      state.status = 'failed';
      state.error = 'Execution stopped by user';
      state.endTime = new Date();
      this.notifyCallbacks(taskId, state);
      return true;
    }
    return false;
  }
}

// Export singleton instance
const taskExecutionService = new TaskExecutionService();
export default taskExecutionService;