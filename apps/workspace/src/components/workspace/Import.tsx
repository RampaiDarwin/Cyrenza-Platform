import { useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Database, Link, CheckCircle, X, RefreshCw, Trash2, Loader2 } from 'lucide-react';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { useImportStore, useSourceConnectionsStore, type ConnectorType } from '@/stores';

// Format file size
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

// Format relative time
const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
};

export function Import() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Import store - for file uploads, URL imports, and recent imports
  const {
    recentImports,
    isDragging,
    urlInput,
    isLoading: isImportLoading,
    isUploading,
    isImportingUrl,
    fetchImportData,
    uploadFiles,
    removeImport,
    importFromUrl,
    setUrlInput,
    setIsDragging,
    retryFailedImport,
  } = useImportStore();

  // Source Connections store - for OAuth integrations (Google Drive, Dropbox, etc.)
  const {
    connectors,
    connections,
    isLoading: isConnectionsLoading,
    isSyncing,
    oauthPending,
    fetchConnectors,
    fetchConnections,
    initiateOAuth,
    deleteConnection,
    triggerSync,
  } = useSourceConnectionsStore();

  // Combine loading states
  const isLoading = isImportLoading || isConnectionsLoading;

  // Map connectors and connections to display format
  interface ConnectedSourceDisplay {
    id: string;
    type: ConnectorType;
    name: string;
    logo: string;
    status: string;
    accountEmail?: string;
    lastSynced?: string;
  }

  const connectedSources = useMemo((): ConnectedSourceDisplay[] => {
    // Start with available connectors
    const sourcesList = connectors.map((connector) => {
      // Find active connection for this connector type
      const connection = Array.from(connections.values()).find(
        (c) => c.connector_type === connector.type
      );

      return {
        id: connection?.connection_id || connector.connector_id,
        type: connector.type,
        name: connector.name,
        logo: connector.icon_url || `/icons/${connector.type.toLowerCase()}.svg`,
        status: connection?.status || 'not_connected',
        accountEmail: connection?.account_info?.email,
        lastSynced: connection?.last_sync_at,
      };
    });

    return sourcesList;
  }, [connectors, connections]);

  // Fetch data on mount
  useEffect(() => {
    fetchImportData();
    fetchConnectors();
    fetchConnections();
  }, [fetchImportData, fetchConnectors, fetchConnections]);

  // Handle OAuth connection
  const handleConnect = useCallback(async (connectorType: ConnectorType, connectorName: string) => {
    try {
      const authUrl = await initiateOAuth(connectorType, connectorName);
      // Redirect to OAuth authorization URL
      if (authUrl) {
        window.location.href = authUrl;
      }
    } catch (error) {
      console.error('Failed to initiate OAuth:', error);
    }
  }, [initiateOAuth]);

  // Handle disconnect
  const handleDisconnect = useCallback(async (connectionId: string) => {
    try {
      await deleteConnection(connectionId);
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  }, [deleteConnection]);

  // Handle import from connected source (triggers sync)
  const handleImportFromSource = useCallback(async (connectionId: string) => {
    try {
      await triggerSync(connectionId, { sync_type: 'incremental' });
    } catch (error) {
      console.error('Failed to import from source:', error);
    }
  }, [triggerSync]);

  // Handle file selection
  const handleFileSelect = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      uploadFiles(Array.from(files), 'root');
    }
  }, [uploadFiles]);

  // Handle drag events
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, [setIsDragging]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, [setIsDragging]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  }, [setIsDragging, handleFileSelect]);

  // Handle URL import
  const handleUrlImport = useCallback(() => {
    if (urlInput.trim()) {
      importFromUrl(urlInput);
    }
  }, [urlInput, importFromUrl]);

  // Handle key press for URL input
  const handleUrlKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleUrlImport();
    }
  }, [handleUrlImport]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <div className="text-sm font-normal tracking-tighter text-muted-foreground">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto transition-colors duration-200 bg-background">
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Description */}
        <p className="text-sm font-normal tracking-tighter text-muted-foreground mb-6">
          Upload files, connect data sources, or import content from external platforms.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-1"
        >
          {/* File Upload */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <Upload className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Upload Files
              </h2>
              {isUploading && (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              )}
            </div>
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".csv,.json,.pdf,.docx,.doc,.xlsx,.xls"
              className="hidden"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFileSelect(e.target.files)}
            />
            
            {/* Drop zone */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed p-8 text-center transition-all cursor-pointer ${
                isDragging
                  ? 'border-accent-foreground bg-accent'
                  : 'border-border hover:border-muted-foreground'
              }`}
            >
              <Upload className={`w-8 h-8 mx-auto mb-3 transition-colors ${
                isDragging ? 'text-foreground' : 'text-muted-foreground'
              }`} />
              <p className="text-sm font-normal tracking-tighter mb-1 text-foreground">
                {isDragging ? 'Drop files here' : 'Drop files here or click to browse'}
              </p>
              <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                Supports CSV, JSON, PDF, DOCX, XLSX
              </p>
            </div>
          </div>

          {/* Import from URL */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <Link className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Import from URL
              </h2>
            </div>
            <div className="space-y-3">
              <input
                type="url"
                value={urlInput}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUrlInput(e.target.value)}
                onKeyPress={handleUrlKeyPress}
                placeholder="https://example.com/data.csv"
                className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
              />
              <button 
                onClick={handleUrlImport}
                disabled={!urlInput.trim() || isImportingUrl}
                className="px-4 py-2 text-sm transition-colors font-normal tracking-tighter disabled:opacity-50 disabled:cursor-not-allowed bg-foreground text-background hover:opacity-90"
              >
                {isImportingUrl ? 'Importing...' : 'Import from URL'}
              </button>
            </div>
          </div>

          {/* Connected Sources */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <Database className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Connected Sources
              </h2>
            </div>
            <div className="space-y-3">
              {connectedSources.map((source) => (
                <div
                  key={source.id}
                  className="flex items-center justify-between py-3 border-b last:border-0 border-border"
                >
                  <div className="flex items-center gap-3">
                    <img src={source.logo} alt={source.name} className="w-5 h-5 object-contain" />
                    <div>
                      <p className="text-sm font-normal tracking-tighter text-foreground">
                        {source.name}
                      </p>
                      <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                        {source.status === 'connected' 
                          ? source.accountEmail || 'Connected'
                          : source.status === 'pending'
                            ? 'Connecting...'
                            : 'Not Connected'
                        }
                        {source.lastSynced && source.status === 'connected' && (
                          <span className="ml-2">• Synced {formatRelativeTime(source.lastSynced)}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {source.status === 'connected' ? (
                      <>
                        <button 
                          onClick={() => handleImportFromSource(source.id)}
                          disabled={isSyncing}
                          className="text-sm font-normal tracking-tighter transition-colors text-foreground hover:text-muted-foreground disabled:opacity-50"
                        >
                          {isSyncing ? 'Syncing...' : 'Import'}
                        </button>
                        <button 
                          onClick={() => handleDisconnect(source.id)}
                          className="p-1 transition-colors hover:bg-accent"
                        >
                          <X className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </>
                    ) : source.status === 'pending' || oauthPending ? (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    ) : (
                      <button 
                        onClick={() => handleConnect(source.type, source.name)}
                        className="px-3 py-1 text-xs transition-colors font-normal tracking-tighter bg-foreground text-background hover:opacity-90"
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Imports */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Recent Imports
              </h2>
            </div>
            
            {recentImports.length === 0 ? (
              <p className="text-sm font-normal tracking-tighter text-muted-foreground">
                No imports yet
              </p>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {recentImports.slice(0, 10).map((importItem) => (
                    <motion.div
                      key={importItem.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center justify-between py-3 border-b last:border-0 border-border"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-normal tracking-tighter truncate text-foreground">
                            {importItem.name}
                          </p>
                          <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                            {formatRelativeTime(importItem.importedAt || importItem.createdAt || importItem.uploadedAt)}
                            {(importItem.size ?? 0) > 0 && ` • ${formatFileSize(importItem.size ?? 0)}`}
                            {importItem.rows && ` • ${importItem.rows.toLocaleString()} rows`}
                          </p>
                          
                          {/* Progress bar for processing items */}
                          {importItem.status === 'processing' && (
                            <div className="mt-2 w-full h-1 bg-muted">
                              <motion.div 
                                className="h-full bg-foreground"
                                initial={{ width: 0 }}
                                animate={{ width: `${importItem.progress || 0}%` }}
                                transition={{ duration: 0.3 }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                        {importItem.status === 'processing' ? (
                          <span className="text-xs font-normal tracking-tighter text-muted-foreground">
                            {importItem.progress}%
                          </span>
                        ) : importItem.status === 'completed' ? (
                          <span className="text-xs px-2 py-1 font-normal tracking-tighter border bg-muted text-muted-foreground border-border">
                            Completed
                          </span>
                        ) : importItem.status === 'failed' ? (
                          <>
                            <span className="text-xs px-2 py-1 font-normal tracking-tighter border border-red-500/30 text-red-500 bg-red-500/10">
                              Failed
                            </span>
                            <Tooltip content="Retry" position="top">
                              <button 
                                onClick={() => retryFailedImport(importItem.id)}
                                className="p-1 transition-colors hover:bg-accent"
                              >
                                <RefreshCw className="w-4 h-4 text-muted-foreground" />
                              </button>
                            </Tooltip>
                          </>
                        ) : (
                          <span className="text-xs px-2 py-1 font-normal tracking-tighter border bg-muted text-muted-foreground border-border">
                            Pending
                          </span>
                        )}
                        
                        <Tooltip content="Remove" position="top">
                          <button 
                            onClick={() => removeImport(importItem.id)}
                            className="p-1 transition-colors hover:bg-accent"
                          >
                            <Trash2 className="w-4 h-4 text-muted-foreground" />
                          </button>
                        </Tooltip>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
