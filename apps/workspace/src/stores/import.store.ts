/**
 * Import Store
 * 
 * Purpose: Import workflow state - this is a workflow, not a page
 * Import should feel like a guided pipeline, not a form.
 */

import { create } from 'zustand';
import { importService } from '@/services';

interface ImportItem {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'failed';
  progress: number;
  source: 'file' | 'url' | 'drive';
  createdAt: string;
  importedAt?: string;
  rows?: number;
  error?: string;
}

interface ConnectedSource {
  id: string;
  name: string;
  type: 'google-drive' | 'dropbox' | 'notion' | 'onedrive';
  icon: string;
  logo?: string;
  connected: boolean;
  status?: 'connected' | 'disconnected' | 'pending' | 'error';
  accountEmail?: string;
  lastSync?: string;
  lastSynced?: string;
  provider?: string;
}

interface ImportState {
  // State
  recentImports: ImportItem[];
  connectedSources: ConnectedSource[];
  isDragging: boolean;
  urlInput: string;
  isLoading: boolean;
  isUploading: boolean;
  isImportingUrl: boolean;
  
  // Actions
  fetchImportData: () => Promise<void>;
  uploadFiles: (files: File[]) => Promise<void>;
  removeImport: (importId: string) => Promise<void>;
  importFromUrl: (url: string) => Promise<void>;
  setUrlInput: (url: string) => void;
  connectSource: (sourceType: ConnectedSource['type']) => Promise<void>;
  disconnectSource: (sourceId: string) => Promise<void>;
  importFromSource: (sourceId: string) => Promise<void>;
  setIsDragging: (dragging: boolean) => void;
  retryFailedImport: (importId: string) => Promise<void>;
}

export const useImportStore = create<ImportState>((set, get) => ({
  // Initial state
  recentImports: [],
  connectedSources: [],
  isDragging: false,
  urlInput: '',
  isLoading: false,
  isUploading: false,
  isImportingUrl: false,

  // Actions
  fetchImportData: async () => {
    set({ isLoading: true });
    try {
      const data = await importService.getImportData() as {
        recentImports: ImportItem[];
        connectedSources: ConnectedSource[];
      };
      set({
        recentImports: data.recentImports || [],
        connectedSources: data.connectedSources || []
      });
    } catch (error) {
      console.error('Failed to fetch import data:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  uploadFiles: async (files: File[]) => {
    set({ isUploading: true });
    try {
      for (const file of files) {
        await importService.uploadFile(file);
      }
      await get().fetchImportData();
    } catch (error) {
      console.error('Failed to upload files:', error);
    } finally {
      set({ isUploading: false });
    }
  },

  removeImport: async (importId: string) => {
    try {
      await importService.deleteImport(importId);
      set((state) => ({
        recentImports: state.recentImports.filter(i => i.id !== importId)
      }));
    } catch (error) {
      console.error('Failed to remove import:', error);
    }
  },

  importFromUrl: async (url: string) => {
    set({ isImportingUrl: true });
    try {
      await importService.importFromUrl(url);
      set({ urlInput: '' });
      await get().fetchImportData();
    } catch (error) {
      console.error('Failed to import from URL:', error);
    } finally {
      set({ isImportingUrl: false });
    }
  },

  setUrlInput: (url) => set({ urlInput: url }),

  connectSource: async (sourceType) => {
    try {
      await importService.connectSource(sourceType);
      await get().fetchImportData();
    } catch (error) {
      console.error('Failed to connect source:', error);
    }
  },

  disconnectSource: async (sourceId: string) => {
    try {
      await importService.disconnectSource(sourceId);
      set((state) => ({
        connectedSources: state.connectedSources.map(s =>
          s.id === sourceId ? { ...s, connected: false } : s
        )
      }));
    } catch (error) {
      console.error('Failed to disconnect source:', error);
    }
  },

  importFromSource: async (sourceId: string) => {
    try {
      await importService.importFromSource(sourceId);
      await get().fetchImportData();
    } catch (error) {
      console.error('Failed to import from source:', error);
    }
  },

  setIsDragging: (dragging) => set({ isDragging: dragging }),

  retryFailedImport: async (importId: string) => {
    try {
      await importService.retryImport(importId);
      await get().fetchImportData();
    } catch (error) {
      console.error('Failed to retry import:', error);
    }
  }
}));
