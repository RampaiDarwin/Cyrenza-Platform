# Cyrenza API Reference

This document provides a comprehensive reference for all backend API endpoints and their corresponding frontend implementations.

## Table of Contents

1. [Authentication](#authentication)
2. [Agents](#agents)
3. [Artifacts](#artifacts)
4. [Billing](#billing)
5. [Chat](#chat)
6. [Connections](#connections)
7. [Vault](#vault)
8. [Knowledge/Encyclopedia](#knowledgeencyclopedia)
9. [Governance](#governance)
10. [Workflows](#workflows)
11. [Triggers](#triggers)
12. [Workspaces](#workspaces)
13. [Admin](#admin)

---

## Authentication

**Base Path:** `/v1/auth`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/dev-token` | Get dev token (dev only) | `fetchDevToken()` | - |
| POST | `/forgot-password` | Request password reset | `authApi.forgotPassword()` | - |
| POST | `/login` | Login | `authApi.login()` | - |
| POST | `/logout` | Logout | `authApi.logout()` | - |
| GET | `/me` | Get current user | `authApi.me()` | - |
| POST | `/profile` | Update profile | `authApi.updateProfile()` | - |
| POST | `/refresh` | Refresh token | `authApi.refresh()` | - |
| POST | `/register` | Register new user | `authApi.register()` | - |
| POST | `/verify-email` | Verify email | `authApi.verifyEmail()` | - |

**Location:** `lib/api/auth.ts`

---

## Agents

**Base Path:** `/v1/agents`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/` | List agents | `agentsApi.list()` | `useAgents()` |
| GET | `/async` | List async jobs | - | - |
| POST | `/async` | Create async job | `agentsApi.execute()` | `useExecuteAgent()` |
| DELETE | `/async/{job_id}` | Cancel async job | `agentsApi.cancelExecution()` | `useCancelJob()` |
| GET | `/async/{job_id}` | Get async job status | `agentsApi.getExecution()` | `useAsyncJob()` |
| POST | `/async/{job_id}/retry` | Retry failed job | `agentsApi.retryExecution()` | `useRetryJob()` |
| GET | `/catalog` | Get agent catalog | `agentsApi.list()` | `useAgentCatalog()` |
| GET | `/{agent_id}` | Get agent details | `agentsApi.get()` | `useAgent()` |

**Location:** `lib/api/agents.ts`, `hooks/useAgents.ts`

---

## Artifacts

**Base Path:** `/v1/artifacts`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/` | List artifacts | `artifactsApi.list()` | - |
| POST | `/` | Create artifact | - | - |
| DELETE | `/{artifact_id}` | Delete artifact | `artifactsApi.delete()` | - |
| GET | `/{artifact_id}` | Get artifact | `artifactsApi.get()` | - |
| GET | `/{artifact_id}/download` | Download artifact | `artifactsApi.download()` | - |
| DELETE | `/{artifact_id}/pin` | Unpin artifact | `artifactsApi.unpin()` | - |
| POST | `/{artifact_id}/pin` | Pin artifact | `artifactsApi.pin()` | - |

**Location:** `lib/api/artifacts.ts`

---

## Billing

**Base Path:** `/v1/billing`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/invoice/preview` | Preview upcoming invoice | `billingApi.getInvoicePreview()` | `useInvoicePreview()` |
| GET | `/portal` | Stripe portal link | `billingApi.getPortalUrl()` | `useGetPortalUrl()` |
| GET | `/pricing` | Get pricing | `billingApi.getPricing()` | `usePricing()` |
| POST | `/runs` | Log agent run for billing | - | - |
| GET | `/subscription` | Get subscription | `billingApi.getSubscription()` | `useSubscription()` |
| POST | `/subscription` | Create subscription | `billingApi.createSubscription()` | `useCreateSubscription()` |
| POST | `/subscription/cancel` | Cancel subscription | `billingApi.cancelSubscription()` | `useCancelSubscription()` |
| POST | `/subscription/seats` | Update seat count | - | - |
| POST | `/subscription/upgrade` | Upgrade plan | `billingApi.upgradeSubscription()` | `useUpgradeSubscription()` |
| POST | `/subscription/verticals` | Add/remove verticals | - | - |
| GET | `/usage` | Get current usage | `billingApi.getUsage()` | `useUsage()` |
| GET | `/usage/history` | Usage history | `billingApi.getUsageHistory()` | `useUsageHistory()` |

**Location:** `lib/api/billing.ts`, `hooks/useBilling.ts`

---

## Chat

**Base Path:** `/v1/chat`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/conversations` | List conversations | `chatApi.listConversations()` | - |
| DELETE | `/{conversation_id}` | Delete conversation | `chatApi.deleteConversation()` | - |
| GET | `/{conversation_id}` | Get conversation | `chatApi.getConversation()` | - |

**Note:** Chat streaming uses SSE via `lib/streaming/sse.ts`

**Location:** `lib/api/chat.ts`

---

## Connections

**Base Path:** `/v1/connections`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/` | List connections | `connectionsApi.listConnected()` | - |
| POST | `/` | Create connection | - | - |
| GET | `/available` | List available integrations | `connectionsApi.listAvailable()` | - |
| DELETE | `/{connection_id}` | Delete connection | `connectionsApi.disconnect()` | - |
| GET | `/{connection_id}` | Get connection | `connectionsApi.get()` | - |
| PATCH | `/{connection_id}` | Update connection | - | - |
| GET | `/{connection_id}/oauth/callback` | OAuth callback | `connectionsApi.callback()` | - |
| POST | `/{connection_id}/oauth/start` | Start OAuth flow | `connectionsApi.connect()` | - |
| POST | `/{connection_id}/sync` | Trigger sync | - | - |
| GET | `/{connection_id}/sync/status` | Sync status | `connectionsApi.getStatus()` | - |

**Location:** `lib/api/connections.ts`

---

## Vault

**Base Path:** `/v1/vault`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/files` | List files | `vaultApi.listFiles()` | `useVaultFiles()` |
| POST | `/files` | Upload file | `vaultApi.uploadFile()` | `useUploadFile()` |
| DELETE | `/files/{file_id}` | Delete file | `vaultApi.deleteFile()` | `useDeleteFile()` |
| GET | `/files/{file_id}` | Get file | `vaultApi.getFile()` | `useVaultFile()` |
| GET | `/files/{file_id}/status` | Get processing status | `vaultApi.getFile()` | `useFileProcessingStatus()` |
| GET | `/folders` | List folders | `vaultApi.listFolders()` | `useVaultFolders()` |
| POST | `/folders` | Create folder | `vaultApi.createFolder()` | `useCreateFolder()` |
| DELETE | `/folders/{folder_id}` | Delete folder | `vaultApi.deleteFolder()` | `useDeleteFolder()` |
| GET | `/folders/{folder_id}` | Get folder | `vaultApi.getFolder()` | `useVaultFolder()` |
| PUT | `/folders/{folder_id}` | Update folder | `vaultApi.renameFolder()` | `useRenameFolder()` |
| GET | `/folders/{folder_id}/contents` | Get folder contents | - | `useFolderContents()` |
| POST | `/review` | Create review session | `vaultApi.startReview()` | `useStartReview()` |
| DELETE | `/review/{review_id}` | Delete review | `vaultApi.deleteReview()` | `useDeleteReview()` |
| GET | `/review/{review_id}` | Get review | `vaultApi.getReview()` | `useVaultReview()` |
| POST | `/review/{review_id}/export` | Export review | `vaultApi.exportReview()` | - |
| GET | `/reviews` | List reviews | `vaultApi.listReviews()` | `useVaultReviews()` |
| POST | `/search` | Search vault | `vaultApi.search()` | `useVaultSearch()` |

**Location:** `lib/api/vault.ts`, `hooks/useVault.ts`

---

## Knowledge/Encyclopedia

**Base Path:** `/v1/knowledge`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/entries` | List entries | - | - |
| POST | `/entries` | Create entry | - | - |
| DELETE | `/entries/{entry_id}` | Delete entry | - | - |
| GET | `/entries/{entry_id}` | Get entry | - | - |
| PUT | `/entries/{entry_id}` | Update entry | - | - |
| POST | `/extract` | Extract knowledge | `knowledgeApi.extract()` | - |
| GET | `/patterns` | List patterns | `knowledgeApi.listPatterns()` | - |
| GET | `/patterns/{pattern_id}` | Get pattern | `knowledgeApi.getPattern()` | - |
| POST | `/patterns/{pattern_id}/feedback` | Submit feedback | `knowledgeApi.submitFeedback()` | - |
| POST | `/search` | Search knowledge | - | - |
| GET | `/stats` | Knowledge stats | `knowledgeApi.getStats()` | - |

**Location:** `lib/api/knowledge.ts`

---

## Governance

**Base Path:** `/v1/governance`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/approvals` | List approvals | `governanceApi.listApprovals()` | `useApprovals()` |
| POST | `/approvals` | Create approval | `governanceApi.createApproval()` | `useCreateApproval()` |
| POST | `/approvals/{approval_id}/approve` | Approve | `governanceApi.approve()` | `useApprove()` |
| POST | `/approvals/{approval_id}/reject` | Reject | `governanceApi.reject()` | `useReject()` |
| GET | `/audit/logs` | Audit logs | `governanceApi.getAuditLogs()` | `useAuditLogs()` |
| POST | `/audit/reports` | Generate audit report | `governanceApi.generateAuditReport()` | `useGenerateAuditReport()` |
| GET | `/compliance` | List frameworks | `governanceApi.listFrameworks()` | `useComplianceFrameworks()` |
| GET | `/compliance/{framework}` | Get framework | `governanceApi.getFramework()` | `useComplianceFramework()` |
| GET | `/compliance/{framework}/controls` | Get controls | `governanceApi.getFrameworkControls()` | `useComplianceControls()` |
| GET | `/policies` | List policies | `governanceApi.listPolicies()` | `usePolicies()` |
| POST | `/policies` | Create policy | `governanceApi.createPolicy()` | `useCreatePolicy()` |
| GET | `/policies/{policy_id}` | Get policy | `governanceApi.getPolicy()` | `usePolicy()` |
| GET | `/risks` | List risks | `governanceApi.listRisks()` | `useRisks()` |
| GET | `/risks/{risk_id}` | Get risk | `governanceApi.getRisk()` | `useRisk()` |

**Location:** `lib/api/governance.ts`, `hooks/useGovernance.ts`

---

## Workflows

**Base Path:** `/v1/workflows`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/checkpoints/pending` | Pending checkpoints | `workflowCheckpointsApi.getPending()` | `usePendingCheckpoints()` |
| GET | `/runs` | List runs | `workflowRunsApi.list()` | `useWorkflowRuns()` |
| POST | `/runs` | Create run | `workflowRunsApi.start()` | `useStartWorkflowRun()` |
| GET | `/runs/{run_id}` | Get run | `workflowRunsApi.get()` | `useWorkflowRun()` |
| POST | `/runs/{run_id}/cancel` | Cancel run | `workflowRunsApi.cancel()` | `useCancelWorkflowRun()` |
| GET | `/runs/{run_id}/checkpoints` | Get checkpoints | `workflowRunsApi.getCheckpoints()` | `useWorkflowRunCheckpoints()` |
| POST | `/runs/{run_id}/checkpoints/{checkpoint_id}/respond` | Respond to checkpoint | `workflowCheckpointsApi.respond()` | `useRespondToCheckpoint()` |
| POST | `/runs/{run_id}/messages` | Send message | `workflowRunsApi.sendMessage()` | `useSendWorkflowMessage()` |
| POST | `/runs/{run_id}/pause` | Pause run | `workflowRunsApi.pause()` | `usePauseWorkflowRun()` |
| POST | `/runs/{run_id}/resume` | Resume run | `workflowRunsApi.resume()` | `useResumeWorkflowRun()` |
| GET | `/templates` | List templates | `workflowTemplatesApi.list()` | `useWorkflowTemplates()` |
| POST | `/templates` | Create template | `workflowTemplatesApi.create()` | `useCreateWorkflowTemplate()` |
| DELETE | `/templates/{template_id}` | Delete template | `workflowTemplatesApi.delete()` | `useDeleteWorkflowTemplate()` |
| GET | `/templates/{template_id}` | Get template | `workflowTemplatesApi.get()` | `useWorkflowTemplate()` |
| PUT | `/templates/{template_id}` | Update template | `workflowTemplatesApi.update()` | `useUpdateWorkflowTemplate()` |
| POST | `/templates/{template_id}/publish` | Publish template | `workflowTemplatesApi.publish()` | `usePublishWorkflowTemplate()` |

**Location:** `lib/api/workflows.ts`, `hooks/useWorkflows.ts`

---

## Triggers

**Base Path:** `/v1/workflows/triggers`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/` | List triggers | `triggersApi.list()` | - |
| POST | `/` | Create trigger | `triggersApi.create()` | - |
| POST | `/webhook/{trigger_id}` | Webhook endpoint | - | - |
| DELETE | `/{trigger_id}` | Delete trigger | `triggersApi.delete()` | - |
| GET | `/{trigger_id}` | Get trigger | `triggersApi.get()` | - |
| PUT | `/{trigger_id}` | Update trigger | `triggersApi.update()` | - |
| GET | `/{trigger_id}/logs` | Trigger logs | `triggersApi.listExecutions()` | - |
| POST | `/{trigger_id}/pause` | Pause trigger | `triggersApi.deactivate()` | - |
| POST | `/{trigger_id}/resume` | Resume trigger | `triggersApi.activate()` | - |
| POST | `/{trigger_id}/test` | Test trigger | `triggersApi.test()` | - |

**Location:** `lib/api/triggers.ts`

---

## Workspaces

**Base Path:** `/v1/workspaces`

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/` | List workspaces | `workspacesApi.list()` | `useWorkspaces()` |
| POST | `/` | Create workspace | `workspacesApi.create()` | `useCreateWorkspace()` |
| GET | `/templates` | List workspace templates | `workspacesApi.listTemplates()` | `useWorkspaceTemplates()` |
| GET | `/templates/categories` | Template categories | `workspacesApi.listTemplateCategories()` | `useWorkspaceTemplateCategories()` |
| POST | `/templates/create-workspace` | Create from template | `workspacesApi.createFromTemplate()` | `useCreateFromTemplate()` |
| GET | `/templates/{template_id}` | Get template | - | - |
| DELETE | `/{workspace_id}` | Delete workspace | `workspacesApi.delete()` | `useDeleteWorkspace()` |
| GET | `/{workspace_id}` | Get workspace | `workspacesApi.get()` | `useWorkspace()` |
| PUT | `/{workspace_id}` | Update workspace | `workspacesApi.update()` | `useUpdateWorkspace()` |
| POST | `/{workspace_id}/archive` | Archive workspace | `workspacesApi.archive()` | `useArchiveWorkspace()` |
| POST | `/{workspace_id}/duplicate` | Duplicate workspace | `workspacesApi.duplicate()` | `useDuplicateWorkspace()` |
| POST | `/{workspace_id}/leave` | Leave workspace | `workspacesApi.leave()` | `useLeaveWorkspace()` |
| GET | `/{workspace_id}/members` | List members | `workspacesApi.getMembers()` | `useWorkspaceMembers()` |
| POST | `/{workspace_id}/members` | Add member | `workspacesApi.addMember()` | `useAddWorkspaceMember()` |
| DELETE | `/{workspace_id}/members/{member_user_id}` | Remove member | `workspacesApi.removeMember()` | `useRemoveWorkspaceMember()` |
| PATCH | `/{workspace_id}/members/{member_user_id}` | Update member role | `workspacesApi.updateMemberRole()` | `useUpdateWorkspaceMember()` |
| POST | `/{workspace_id}/transfer` | Transfer ownership | `workspacesApi.transferOwnership()` | `useTransferWorkspaceOwnership()` |

**Location:** `lib/api/workspaces.ts`, `hooks/useWorkspaces.ts`

---

## Admin

**Base Path:** `/v1/admin`

### Activity

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/activity` | Activity log | `adminActivityApi.list()` | `useAdminActivity()` |

### Agents

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/agents` | Manage agents | `adminAgentsApi.list()` | `useAdminAgents()` |
| GET | `/agents/{agent_id}` | Get agent | `adminAgentsApi.get()` | `useAdminAgent()` |
| PUT | `/agents/{agent_id}/toggle` | Enable/disable agent | `adminAgentsApi.toggle()` | `useToggleAgent()` |

### Analytics

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/analytics` | Analytics overview | `adminAnalyticsApi.getOverview()` | `useAdminAnalytics()` |
| GET | `/analytics/agents` | Agent analytics | `adminAnalyticsApi.getAgentAnalytics()` | `useAdminAgentAnalytics()` |
| GET | `/analytics/users` | User analytics | `adminAnalyticsApi.getUserAnalytics()` | `useAdminUserAnalytics()` |

### Billing

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/billing` | Billing info | `adminBillingApi.get()` | `useAdminBilling()` |

### Connections

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/connections` | Manage connections | `adminConnectionsApi.list()` | `useAdminConnections()` |
| DELETE | `/connections/{connection_id}` | Delete connection | `adminConnectionsApi.delete()` | `useDeleteAdminConnection()` |
| GET | `/connections/{connection_id}` | Get connection | `adminConnectionsApi.get()` | `useAdminConnection()` |
| POST | `/connections/{connection_id}/sync` | Sync connection | `adminConnectionsApi.sync()` | `useSyncAdminConnection()` |

### Exports

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/exports` | Export settings | `adminExportsApi.get()` | `useAdminExports()` |
| PUT | `/exports` | Update exports | `adminExportsApi.update()` | `useUpdateExports()` |
| PUT | `/exports/formats/{format_id}/toggle` | Toggle format | `adminExportsApi.toggleFormat()` | `useToggleExportFormat()` |

### Groups

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/groups` | List groups | `adminGroupsApi.list()` | `useAdminGroups()` |
| POST | `/groups` | Create group | `adminGroupsApi.create()` | `useCreateGroup()` |
| DELETE | `/groups/{group_id}` | Delete group | `adminGroupsApi.delete()` | `useDeleteGroup()` |
| GET | `/groups/{group_id}` | Get group | `adminGroupsApi.get()` | `useAdminGroup()` |
| PUT | `/groups/{group_id}` | Update group | `adminGroupsApi.update()` | `useUpdateGroup()` |
| DELETE | `/groups/{group_id}/members/{user_id}` | Remove member | `adminGroupsApi.removeMember()` | - |
| POST | `/groups/{group_id}/members/{user_id}` | Add member | `adminGroupsApi.addMember()` | - |

### Models

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/models` | Manage models | `adminModelsApi.list()` | `useAdminModels()` |
| PUT | `/models/default` | Set default model | `adminModelsApi.setDefault()` | `useSetDefaultModel()` |
| PUT | `/models/{model_id}/toggle` | Toggle model | `adminModelsApi.toggle()` | `useToggleModel()` |

### Organization

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/organization` | Get org settings | `adminOrganizationApi.get()` | `useAdminOrganization()` |
| PUT | `/organization` | Update org settings | `adminOrganizationApi.update()` | `useUpdateOrganization()` |

### Policies

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/policies` | List policies | `adminPoliciesApi.list()` | `useAdminPolicies()` |
| POST | `/policies` | Create policy | `adminPoliciesApi.create()` | `useCreateAdminPolicy()` |
| DELETE | `/policies/{policy_id}` | Delete policy | `adminPoliciesApi.delete()` | `useDeleteAdminPolicy()` |
| GET | `/policies/{policy_id}` | Get policy | `adminPoliciesApi.get()` | `useAdminPolicy()` |
| PUT | `/policies/{policy_id}` | Update policy | `adminPoliciesApi.update()` | `useUpdateAdminPolicy()` |
| PUT | `/policies/{policy_id}/toggle` | Toggle policy | `adminPoliciesApi.toggle()` | `useToggleAdminPolicy()` |

### Roles

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/roles` | List roles | `adminRolesApi.list()` | `useAdminRoles()` |
| POST | `/roles` | Create role | `adminRolesApi.create()` | `useCreateRole()` |
| DELETE | `/roles/{role_id}` | Delete role | `adminRolesApi.delete()` | `useDeleteRole()` |
| PUT | `/roles/{role_id}` | Update role | `adminRolesApi.update()` | `useUpdateRole()` |

### Sharing

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/sharing` | Sharing settings | `adminSharingApi.get()` | `useAdminSharing()` |
| PUT | `/sharing` | Update sharing | `adminSharingApi.update()` | `useUpdateSharing()` |

### SSO

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| DELETE | `/sso` | Delete SSO config | `adminSSOApi.delete()` | `useDeleteSSO()` |
| GET | `/sso` | Get SSO config | `adminSSOApi.get()` | `useAdminSSO()` |
| PUT | `/sso` | Update SSO config | `adminSSOApi.update()` | `useUpdateSSO()` |
| POST | `/sso/test` | Test SSO | `adminSSOApi.test()` | `useTestSSO()` |

### Users

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/users` | List users | `adminUsersApi.list()` | `useAdminUsers()` |
| POST | `/users/invite` | Invite user | `adminUsersApi.invite()` | `useInviteUser()` |
| DELETE | `/users/{user_id}` | Remove user | `adminUsersApi.remove()` | `useRemoveUser()` |
| PATCH | `/users/{user_id}/role` | Change role | `adminUsersApi.updateRole()` | `useUpdateUserRole()` |

### Workspaces

| Method | Endpoint | Description | Frontend API | Hook |
|--------|----------|-------------|--------------|------|
| GET | `/workspaces` | List workspaces | `adminWorkspacesApi.list()` | - |
| POST | `/workspaces` | Create workspace | `adminWorkspacesApi.create()` | - |
| DELETE | `/workspaces/{workspace_id}` | Delete workspace | `adminWorkspacesApi.archive()` | - |
| GET | `/workspaces/{workspace_id}` | Get workspace | `adminWorkspacesApi.get()` | - |
| PATCH | `/workspaces/{workspace_id}` | Update workspace | `adminWorkspacesApi.update()` | - |
| GET | `/workspaces/{workspace_id}/members` | List members | `adminWorkspacesApi.listMembers()` | - |
| POST | `/workspaces/{workspace_id}/members` | Add member | `adminWorkspacesApi.addMember()` | - |
| DELETE | `/workspaces/{workspace_id}/members/{user_id}` | Remove member | `adminWorkspacesApi.removeMember()` | - |
| PATCH | `/workspaces/{workspace_id}/members/{user_id}` | Update member | `adminWorkspacesApi.updateMemberRole()` | - |

**Location:** `lib/api/admin.ts`, `hooks/useAdmin.ts`

---

## Usage Examples

### Using API Functions Directly

```typescript
import { agentsApi, vaultApi, billingApi } from '@/lib/api';

// List agents
const agents = await agentsApi.list('finance');

// Upload a file
const result = await vaultApi.uploadFile(file, folderId, undefined, (progress) => {
  console.log(`Upload progress: ${progress}%`);
});

// Get subscription
const subscription = await billingApi.getSubscription();
```

### Using React Query Hooks

```typescript
import { useAgents, useVaultFiles, useSubscription } from '@/hooks';

function MyComponent() {
  // Agents with caching and auto-refresh
  const { data: agents, isLoading, error } = useAgents('finance');
  
  // Files in a folder
  const { data: files } = useVaultFiles(folderId);
  
  // Subscription with 5-minute cache
  const { data: subscription } = useSubscription();
  
  // Mutations with cache invalidation
  const uploadFile = useUploadFile();
  
  const handleUpload = async (file: File) => {
    await uploadFile.mutateAsync({ file, folderId });
    // Cache is automatically invalidated
  };
}
```

### Query Keys for Cache Management

```typescript
import { useQueryClient } from '@tanstack/react-query';
import { agentKeys, vaultKeys, billingKeys } from '@/hooks';

function useCacheManagement() {
  const queryClient = useQueryClient();
  
  // Invalidate all agent queries
  queryClient.invalidateQueries({ queryKey: agentKeys.all });
  
  // Invalidate specific file list
  queryClient.invalidateQueries({ queryKey: vaultKeys.fileList(folderId) });
  
  // Prefetch billing data
  queryClient.prefetchQuery({
    queryKey: billingKeys.subscription(),
    queryFn: () => billingApi.getSubscription(),
  });
}
```

---

## Error Handling

All API functions throw typed errors:

```typescript
import { ApiError, AuthError, ValidationError, isApiError } from '@/lib/api';

try {
  await agentsApi.execute(agentId, request);
} catch (error) {
  if (isApiError(error)) {
    console.error(`API Error: ${error.message} (${error.code})`);
  }
}
```

---

## Authentication Headers

All authenticated requests include:

```
Authorization: Bearer <access_token>
X-Tenant-ID: <tenant_id>
X-Workspace-ID: <workspace_id>
```

These are automatically injected by interceptors in `lib/api/interceptors.ts`.
