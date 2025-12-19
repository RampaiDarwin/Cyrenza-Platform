import { finetuningDataService, TrainingDataPoint, TaskExecutionData } from '@/services/finetuningDataCollection';

/**
 * Export collected fine-tuning data in various formats
 */
export class DataExportService {
  
  /**
   * Export all collected data as OpenAI fine-tuning format (JSONL)
   */
  static exportAsJSONL(): string {
    const allData = finetuningDataService.getAllCollectedData();
    const trainingPoints: TrainingDataPoint[] = [];
    
    allData.forEach((data: TaskExecutionData) => {
      if (data.status === 'completed' && data.userFeedback) {
        const trainingPoint = finetuningDataService.generateTrainingDataPoint(data);
        if (trainingPoint) {
          trainingPoints.push(trainingPoint);
        }
      }
    });
    
    return trainingPoints.map(point => JSON.stringify(point)).join('\n');
  }
  
  /**
   * Export high-quality data only (rating 4+ stars)
   */
  static exportHighQualityJSONL(): string {
    const allData = finetuningDataService.getAllCollectedData();
    const highQualityPoints: TrainingDataPoint[] = [];
    
    allData.forEach((data: TaskExecutionData) => {
      if (data.status === 'completed' && 
          data.userFeedback && 
          data.userFeedback.rating >= 4) {
        const trainingPoint = finetuningDataService.generateTrainingDataPoint(data);
        if (trainingPoint) {
          highQualityPoints.push(trainingPoint);
        }
      }
    });
    
    return highQualityPoints.map(point => JSON.stringify(point)).join('\n');
  }
  
  /**
   * Export data as CSV for analysis
   */
  static exportAsCSV(): string {
    const allData = finetuningDataService.getAllCollectedData();
    
    const headers = [
      'Task ID',
      'AI Employee',
      'User Request',
      'Task Duration (ms)',
      'Steps Count',
      'Tools Used',
      'Deliverables',
      'User Rating',
      'Would Use Again',
      'Comments',
      'Improvements Suggested',
      'Quality Score'
    ];
    
    const rows = allData.map((data: TaskExecutionData) => [
      data.taskId,
      data.aiEmployeeName,
      `"${data.userRequest.replace(/"/g, '""')}"`,
      data.executionTime?.toString() || '',
      data.workflowSteps.length.toString(),
      data.toolConnections.map((t: any) => t.tool).join('; '),
      data.deliverables.map((d: any) => d.filename).join('; '),
      data.userFeedback?.rating?.toString() || '',
      data.userFeedback?.wouldUseAgain?.toString() || '',
      `"${(data.userFeedback?.comments || '').replace(/"/g, '""')}"`,
      data.userFeedback?.improvementSuggestions?.join('; ') || '',
      data.qualityScore?.toString() || ''
    ]);
    
    return [headers.join(','), ...rows.map((row: any) => row.join(','))].join('\n');
  }
  
  /**
   * Download data as file
   */
  static downloadData(format: 'jsonl' | 'csv' | 'high-quality-jsonl', filename?: string) {
    let content: string;
    let mimeType: string;
    let defaultFilename: string;
    
    switch (format) {
      case 'jsonl':
        content = this.exportAsJSONL();
        mimeType = 'application/jsonl';
        defaultFilename = 'cyrenza-training-data.jsonl';
        break;
      case 'high-quality-jsonl':
        content = this.exportHighQualityJSONL();
        mimeType = 'application/jsonl';
        defaultFilename = 'cyrenza-high-quality-training-data.jsonl';
        break;
      case 'csv':
        content = this.exportAsCSV();
        mimeType = 'text/csv';
        defaultFilename = 'cyrenza-training-data.csv';
        break;
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || defaultFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  }
  
  /**
   * Get data statistics
   */
  static getDataStatistics() {
    const allData = finetuningDataService.getAllCollectedData();
    
    const totalTasks = allData.length;
    const completedTasks = allData.filter((d: TaskExecutionData) => d.status === 'completed').length;
    const tasksWithFeedback = allData.filter((d: TaskExecutionData) => d.userFeedback).length;
    const highQualityTasks = allData.filter((d: TaskExecutionData) => d.userFeedback && d.userFeedback.rating >= 4).length;
    
    const averageRating = allData
      .filter((d: TaskExecutionData) => d.userFeedback?.rating)
      .reduce((sum: any, d: TaskExecutionData) => sum + (d.userFeedback!.rating), 0) / tasksWithFeedback || 0;
    
    const averageExecutionTime = allData
      .filter((d: TaskExecutionData) => d.executionTime)
      .reduce((sum: any, d: TaskExecutionData) => sum + d.executionTime!, 0) / completedTasks || 0;
    
    const toolUsageStats = allData
      .flatMap((d: TaskExecutionData) => d.toolConnections)
      .reduce((acc: any, tool: any) => {
        acc[tool.tool] = (acc[tool.tool] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
    
    const aiEmployeeStats = allData
      .reduce((acc: any, data: TaskExecutionData) => {
        acc[data.aiEmployeeName] = (acc[data.aiEmployeeName] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
    
    return {
      totalTasks,
      completedTasks,
      tasksWithFeedback,
      highQualityTasks,
      averageRating: Math.round(averageRating * 10) / 10,
      averageExecutionTime: Math.round(averageExecutionTime / 1000), // in seconds
      toolUsageStats,
      aiEmployeeStats,
      completionRate: Math.round((completedTasks / totalTasks) * 100),
      feedbackRate: Math.round((tasksWithFeedback / completedTasks) * 100),
      qualityRate: Math.round((highQualityTasks / tasksWithFeedback) * 100)
    };
  }
  
  /**
   * Clear all collected data (use with caution)
   */
  static clearAllData(): void {
    if (confirm('Are you sure you want to clear all collected training data? This action cannot be undone.')) {
      finetuningDataService.clearAllData();
    }
  }
}

/**
 * Hook for using data export functionality in React components
 */
export const useDataExport = () => {
  const exportData = (format: 'jsonl' | 'csv' | 'high-quality-jsonl') => {
    DataExportService.downloadData(format);
  };
  
  const getStats = () => {
    return DataExportService.getDataStatistics();
  };
  
  const clearData = () => {
    DataExportService.clearAllData();
  };
  
  return {
    exportData,
    getStats,
    clearData,
    exportAsJSONL: DataExportService.exportAsJSONL,
    exportAsCSV: DataExportService.exportAsCSV,
    exportHighQualityJSONL: DataExportService.exportHighQualityJSONL
  };
};
