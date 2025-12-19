// Cyrenza Production API Service
// All endpoints for the Cyrenza Backend (Google Cloud Run)

const API_BASE_URL = 'https://api.cyrenza.com';

interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class CyrenzaApiService {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = API_BASE_URL;
    this.token = localStorage.getItem('access_token');
  }

  // Helper method for authenticated requests
  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers as Record<string, string>,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // 🔧 System Health & Infrastructure
  async getSystemHealth() {
    return this.request('/health');
  }

  async getSystemReadiness() {
    return this.request('/ready');
  }

  async getSystemMetrics() {
    return this.request('/metrics');
  }

  async getApiStatus() {
    return this.request('/api/v1/status');
  }

  async getDatabaseStatus() {
    return this.request('/api/v1/database/status');
  }

  // Infrastructure Management (Admin)
  async getCacheStats() {
    return this.request('/api/v1/infrastructure/cache/stats');
  }

  async clearCache() {
    return this.request('/api/v1/infrastructure/cache/clear', { method: 'POST' });
  }

  async getVersionInfo() {
    return this.request('/api/v1/infrastructure/versions');
  }

  async getMicroservicesStatus() {
    return this.request('/api/v1/infrastructure/microservices/status');
  }

  // 🔐 Authentication & User Management
  async register(userData: { email: string; password: string; name: string }) {
    const response = await this.request<APIResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return response;
  }

  async login(credentials: { email: string; password: string }) {
    const response = await this.request<APIResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.data?.token) {
      this.token = response.data.token;
      localStorage.setItem('access_token', response.data.token);
    }
    
    return response;
  }

  async getGoogleAuthUrl() {
    return this.request('/api/v1/auth/google/url');
  }

  async handleGoogleCallback(code: string) {
    return this.request(`/api/v1/auth/google/callback?code=${encodeURIComponent(code)}`);
  }

  async googleAuth(token: string) {
    return this.request('/api/v1/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  // User Profile & Management
  async getUserProfile() {
    return this.request('/api/v1/users/profile');
  }

  async updateUserProfile(profileData: any) {
    return this.request('/api/v1/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async getUserUsage() {
    return this.request('/api/v1/user/usage');
  }

  async getAllUsers() {
    return this.request('/api/v1/users');
  }

  async getUser(id: string) {
    return this.request(`/api/v1/users/${id}`);
  }

  async updateUser(id: string, userData: any) {
    return this.request(`/api/v1/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // 💳 Billing & Subscriptions
  async getUpgradeOptions() {
    return this.request('/api/v1/billing/upgrade-options');
  }

  async upgradeTier(tier: string) {
    return this.request(`/api/v1/billing/upgrade/${tier}`, {
      method: 'POST',
    });
  }

  // 🤖 AI Employees
  async getAIEmployees() {
    return this.request('/api/v1/ai-employees');
  }

  async getAIEmployee(id: string) {
    return this.request(`/api/v1/ai-employees/${id}`);
  }

  async interactWithAIEmployee(id: string, message: string, context?: any) {
    return this.request(`/api/v1/ai-employees/${id}/interact`, {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    });
  }

  // AI Employee Workflows
  async getEmployeeWorkflows(id: string) {
    return this.request(`/api/v1/ai-employees/${id}/workflows`);
  }

  async registerWorkflow(id: string, workflow: any) {
    return this.request(`/api/v1/ai-employees/${id}/workflows/register`, {
      method: 'POST',
      body: JSON.stringify(workflow),
    });
  }

  async deleteWorkflow(id: string, workflowId: string) {
    return this.request(`/api/v1/ai-employees/${id}/workflows/${workflowId}`, {
      method: 'DELETE',
    });
  }

  async triggerWorkflow(id: string, workflowData: any) {
    return this.request(`/api/v1/ai-employees/${id}/workflows/trigger`, {
      method: 'POST',
      body: JSON.stringify(workflowData),
    });
  }

  // 🧠 AI Processing & Tasks
  async processAITask(taskData: any) {
    return this.request('/api/v1/ai/process-task', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  }

  async getTaskHistory() {
    return this.request('/api/v1/ai/task-history');
  }

  async executeTask(taskId: string, params?: any) {
    return this.request(`/api/v1/tasks/${taskId}/execute`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async aiChatCompletion(messages: any[], options?: any) {
    return this.request('/api/v1/ai/complete', {
      method: 'POST',
      body: JSON.stringify({ messages, ...options }),
    });
  }

  async generateEmbeddings(text: string) {
    return this.request('/api/v1/ai/embeddings', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }

  async aiChat(message: string, context?: any) {
    return this.request('/api/v1/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    });
  }

  // Sovereign AI
  async sovereignAIReason(query: string, context?: any) {
    return this.request('/api/v1/sovereign-ai/reason', {
      method: 'POST',
      body: JSON.stringify({ query, context }),
    });
  }

  async queryAIMemory(query: string) {
    return this.request('/api/v1/sovereign-ai/memory/query', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  }

  async coordinateAIAgents(coordination: any) {
    return this.request('/api/v1/sovereign-ai/coordinate', {
      method: 'POST',
      body: JSON.stringify(coordination),
    });
  }

  // 📊 Enterprise Analytics
  async trackInteraction(interactionData: any) {
    return this.request('/api/v1/enterprise/analytics/interactions', {
      method: 'POST',
      body: JSON.stringify(interactionData),
    });
  }

  async submitFeedback(feedback: any) {
    return this.request('/api/v1/enterprise/analytics/feedback', {
      method: 'POST',
      body: JSON.stringify(feedback),
    });
  }

  async getPerformanceReports(employeeId?: string) {
    const endpoint = employeeId 
      ? `/api/v1/enterprise/analytics/performance/${employeeId}`
      : '/api/v1/enterprise/analytics/performance';
    return this.request(endpoint);
  }

  async getRealtimeAnalytics() {
    return this.request('/api/v1/enterprise/analytics/realtime');
  }

  async exportAnalytics() {
    return this.request('/api/v1/enterprise/analytics/export');
  }

  //  Workflow Automation
  async createWorkflow(workflowData: any) {
    return this.request('/api/v1/enterprise/workflows', {
      method: 'POST',
      body: JSON.stringify(workflowData),
    });
  }

  async getWorkflowStatus(workflowId: string) {
    return this.request(`/api/v1/enterprise/workflows/${workflowId}`);
  }

  async getAllWorkflows() {
    return this.request('/api/v1/enterprise/workflows');
  }

  async cancelWorkflow(workflowId: string) {
    return this.request(`/api/v1/enterprise/workflows/${workflowId}`, {
      method: 'DELETE',
    });
  }

  async scheduleWorkflow(scheduleData: any) {
    return this.request('/api/v1/enterprise/workflows/schedule', {
      method: 'POST',
      body: JSON.stringify(scheduleData),
    });
  }

  async getWorkflowTemplates() {
    return this.request('/api/v1/enterprise/workflows/templates');
  }

  // Automation Rules
  async createAutomationRule(ruleData: any) {
    return this.request('/api/v1/enterprise/automation/rules', {
      method: 'POST',
      body: JSON.stringify(ruleData),
    });
  }

  async triggerAutomation(triggerData: any) {
    return this.request('/api/v1/enterprise/automation/trigger', {
      method: 'POST',
      body: JSON.stringify(triggerData),
    });
  }

  async getAutomationWorkload() {
    return this.request('/api/v1/enterprise/automation/workload');
  }

  // 📈 Enterprise Reporting
  async generateReport(reportData: any) {
    return this.request('/api/v1/enterprise/reports/generate', {
      method: 'POST',
      body: JSON.stringify(reportData),
    });
  }

  async getReportTemplates() {
    return this.request('/api/v1/enterprise/reports/templates');
  }

  async getReportHistory(templateId?: string) {
    const endpoint = templateId 
      ? `/api/v1/enterprise/reports/history/${templateId}`
      : '/api/v1/enterprise/reports/history';
    return this.request(endpoint);
  }

  async getComplianceReports() {
    return this.request('/api/v1/enterprise/reports/compliance');
  }

  async exportReport(reportId: string) {
    return this.request(`/api/v1/enterprise/reports/${reportId}/export`);
  }

  async scheduleReport(scheduleData: any) {
    return this.request('/api/v1/enterprise/reports/schedule', {
      method: 'POST',
      body: JSON.stringify(scheduleData),
    });
  }

  // Executive Dashboard
  async getExecutiveDashboard() {
    return this.request('/api/v1/enterprise/dashboard/executive');
  }

  // 🏢 Executive Intelligence
  async getExecutiveIntelligenceStatus() {
    return this.request('/api/v1/executive/intelligence/status');
  }

  async conductExecutiveMeeting(meetingData: any) {
    return this.request('/api/v1/executive/meeting/conduct', {
      method: 'POST',
      body: JSON.stringify(meetingData),
    });
  }

  async getExecutiveCockpit() {
    return this.request('/api/v1/executive/cockpit');
  }

  // 📁 File Management
  async uploadFile(file: File, metadata?: any) {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }

    return this.request('/api/v1/files/upload', {
      method: 'POST',
      body: formData,
      headers: {
        // Don't set Content-Type for FormData, let browser set it
      },
    });
  }

  // 📚 Knowledge Base
  async ingestDocument(documentData: any) {
    return this.request('/api/v1/knowledge/ingest-document', {
      method: 'POST',
      body: JSON.stringify(documentData),
    });
  }

  async queryKnowledgeBase(query: string, filters?: any) {
    return this.request('/api/v1/knowledge/query', {
      method: 'POST',
      body: JSON.stringify({ query, filters }),
    });
  }

  // 🔒 Security & Compliance
  async getSecurityStatus() {
    return this.request('/api/v1/security/status');
  }

  async setupMFA() {
    return this.request('/api/v1/security/mfa/setup', {
      method: 'POST',
    });
  }

  async verifyMFA(token: string) {
    return this.request('/api/v1/security/mfa/verify', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async encryptData(data: any) {
    return this.request('/api/v1/security/encrypt', {
      method: 'POST',
      body: JSON.stringify({ data }),
    });
  }

  async getComplianceReport() {
    return this.request('/api/v1/security/compliance/report');
  }

  async getSecurityStatistics() {
    return this.request('/api/v1/security/statistics');
  }

  // 💬 Messaging & Conversations
  async getConversationMessages(conversationId: string) {
    return this.request(`/api/v1/conversations/${conversationId}/messages`);
  }

  async getMessage(messageId: string) {
    return this.request(`/api/v1/messages/${messageId}`);
  }

  async sendMessage(conversationId: string, messageData: any) {
    return this.request(`/api/v1/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async updateMessage(messageId: string, updateData: any) {
    return this.request(`/api/v1/messages/${messageId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async deleteMessage(messageId: string) {
    return this.request(`/api/v1/messages/${messageId}`, {
      method: 'DELETE',
    });
  }

  async addMessageReaction(messageId: string, reaction: string) {
    return this.request(`/api/v1/messages/${messageId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ reaction }),
    });
  }

  async markMessageAsRead(messageId: string) {
    return this.request(`/api/v1/messages/${messageId}/read`, {
      method: 'POST',
    });
  }

  async searchMessages(query: string, filters?: any) {
    const searchParams = new URLSearchParams({ q: query });
    if (filters) {
      Object.keys(filters).forEach(key => {
        searchParams.append(key, filters[key]);
      });
    }
    return this.request(`/api/v1/messages/search?${searchParams.toString()}`);
  }

  //  Project Management
  async getProjects() {
    return this.request('/api/v1/projects');
  }

  async getProject(id: string) {
    return this.request(`/api/v1/projects/${id}`);
  }

  async createProject(projectData: any) {
    return this.request('/api/v1/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
  }

  async updateProject(id: string, updates: any) {
    return this.request(`/api/v1/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteProject(id: string) {
    return this.request(`/api/v1/projects/${id}`, {
      method: 'DELETE',
    });
  }

  async getProjectMembers(projectId: string) {
    return this.request(`/api/v1/projects/${projectId}/members`);
  }

  async addProjectMember(projectId: string, memberData: any) {
    return this.request(`/api/v1/projects/${projectId}/members`, {
      method: 'POST',
      body: JSON.stringify(memberData),
    });
  }

  async removeProjectMember(projectId: string, memberId: string) {
    return this.request(`/api/v1/projects/${projectId}/members/${memberId}`, {
      method: 'DELETE',
    });
  }

  // Utility methods
  setToken(token: string) {
    this.token = token;
    localStorage.setItem('access_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('access_token');
  }

  getToken() {
    return this.token;
  }
}

// Export singleton instance
export const cyrenzaApi = new CyrenzaApiService();
export default cyrenzaApi;
