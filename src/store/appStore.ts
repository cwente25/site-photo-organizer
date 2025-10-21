import { create } from 'zustand';
import { Folder, Photo, FolderContents } from '../types';
import * as folderMgr from '../utils/folderManager';
import * as photoMgr from '../utils/photoManager';

interface AppState {
  // Current folder state
  currentFolderId: string | null; // null = root
  currentFolderContents: FolderContents;
  folderPath: Folder[]; // Breadcrumb path

  // UI State
  isLoading: boolean;
  error: string | null;

  // Selection state
  selectedFolderIds: string[];
  selectedPhotoIds: string[];
  isSelectionMode: boolean;

  // Actions - Folder navigation
  navigateToFolder: (folderId: string | null) => Promise<void>;
  navigateUp: () => Promise<void>;
  refreshCurrentFolder: () => Promise<void>;

  // Actions - Folder operations
  createFolder: (name: string) => Promise<void>;
  renameFolder: (folderId: string, newName: string) => Promise<void>;
  deleteFolder: (folderId: string) => Promise<void>;
  moveFolder: (folderId: string, targetFolderId: string | null) => Promise<void>;

  // Actions - Photo operations
  addPhoto: (photoUri: string, photoName: string) => Promise<Photo | null>;
  deletePhoto: (photoId: string) => Promise<void>;
  renamePhoto: (photoId: string, newName: string) => Promise<void>;
  movePhoto: (photoId: string, targetFolderId: string | null) => Promise<void>;

  // Selection mode
  toggleSelectionMode: () => void;
  toggleFolderSelection: (folderId: string) => void;
  togglePhotoSelection: (photoId: string) => void;
  clearSelection: () => void;
  selectAll: () => void;

  // Batch operations
  batchDeleteSelected: () => Promise<void>;
  batchMoveSelected: (targetFolderId: string | null) => Promise<void>;

  // Utility
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  currentFolderId: null,
  currentFolderContents: { folders: [], photos: [] },
  folderPath: [],
  isLoading: false,
  error: null,
  selectedFolderIds: [],
  selectedPhotoIds: [],
  isSelectionMode: false,

  // Navigate to a folder
  navigateToFolder: async (folderId: string | null) => {
    set({ isLoading: true, error: null });
    try {
      await folderMgr.initializeRootFolder();
      const contents = await folderMgr.getFolderContents(folderId);
      const path = await folderMgr.getFolderPath(folderId);

      set({
        currentFolderId: folderId,
        currentFolderContents: contents,
        folderPath: path,
        isLoading: false,
        selectedFolderIds: [],
        selectedPhotoIds: [],
        isSelectionMode: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to navigate to folder',
        isLoading: false,
      });
    }
  },

  // Navigate to parent folder
  navigateUp: async () => {
    const folderPath = get().folderPath;
    if (folderPath.length === 0) {
      return; // Already at root
    }

    const parentId = folderPath.length === 1 ? null : folderPath[folderPath.length - 2].id;
    await get().navigateToFolder(parentId);
  },

  // Refresh current folder
  refreshCurrentFolder: async () => {
    const currentId = get().currentFolderId;
    await get().navigateToFolder(currentId);
  },

  // Create a new folder
  createFolder: async (name: string) => {
    set({ isLoading: true, error: null });
    try {
      const currentId = get().currentFolderId;
      await folderMgr.createFolder(name, currentId);
      await get().refreshCurrentFolder();
      set({ isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create folder',
        isLoading: false,
      });
    }
  },

  // Rename a folder
  renameFolder: async (folderId: string, newName: string) => {
    set({ isLoading: true, error: null });
    try {
      await folderMgr.renameFolder(folderId, newName);
      await get().refreshCurrentFolder();
      set({ isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to rename folder',
        isLoading: false,
      });
    }
  },

  // Delete a folder
  deleteFolder: async (folderId: string) => {
    set({ isLoading: true, error: null });
    try {
      await folderMgr.deleteFolder(folderId);
      await get().refreshCurrentFolder();
      set({ isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete folder',
        isLoading: false,
      });
    }
  },

  // Move a folder
  moveFolder: async (folderId: string, targetFolderId: string | null) => {
    set({ error: null });
    try {
      await folderMgr.moveFolder(folderId, targetFolderId);
      await get().refreshCurrentFolder();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to move folder',
      });
    }
  },

  // Add a photo
  addPhoto: async (photoUri: string, photoName: string) => {
    set({ error: null });
    try {
      const currentId = get().currentFolderId;
      const photo = await photoMgr.savePhoto(currentId, photoUri, photoName);
      await get().refreshCurrentFolder();
      return photo;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to save photo',
      });
      return null;
    }
  },

  // Delete a photo
  deletePhoto: async (photoId: string) => {
    set({ error: null });
    try {
      const currentId = get().currentFolderId;
      await photoMgr.deletePhoto(currentId, photoId);
      await get().refreshCurrentFolder();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete photo',
      });
    }
  },

  // Rename a photo
  renamePhoto: async (photoId: string, newName: string) => {
    set({ error: null });
    try {
      const currentId = get().currentFolderId;
      await photoMgr.renamePhoto(currentId, photoId, newName);
      await get().refreshCurrentFolder();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to rename photo',
      });
    }
  },

  // Move a photo
  movePhoto: async (photoId: string, targetFolderId: string | null) => {
    set({ error: null });
    try {
      const currentId = get().currentFolderId;
      await photoMgr.movePhoto(currentId, photoId, targetFolderId);
      await get().refreshCurrentFolder();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to move photo',
      });
    }
  },

  // Toggle selection mode
  toggleSelectionMode: () => {
    const isSelectionMode = get().isSelectionMode;
    set({
      isSelectionMode: !isSelectionMode,
      selectedFolderIds: [],
      selectedPhotoIds: [],
    });
  },

  // Toggle folder selection
  toggleFolderSelection: (folderId: string) => {
    const selected = get().selectedFolderIds;
    if (selected.includes(folderId)) {
      set({ selectedFolderIds: selected.filter((id) => id !== folderId) });
    } else {
      set({ selectedFolderIds: [...selected, folderId] });
    }
  },

  // Toggle photo selection
  togglePhotoSelection: (photoId: string) => {
    const selected = get().selectedPhotoIds;
    if (selected.includes(photoId)) {
      set({ selectedPhotoIds: selected.filter((id) => id !== photoId) });
    } else {
      set({ selectedPhotoIds: [...selected, photoId] });
    }
  },

  // Clear selection
  clearSelection: () => {
    set({ selectedFolderIds: [], selectedPhotoIds: [], isSelectionMode: false });
  },

  // Select all items
  selectAll: () => {
    const contents = get().currentFolderContents;
    const allFolderIds = contents.folders.map((f) => f.id);
    const allPhotoIds = contents.photos.map((p) => p.id);
    set({ selectedFolderIds: allFolderIds, selectedPhotoIds: allPhotoIds });
  },

  // Batch delete selected items
  batchDeleteSelected: async () => {
    set({ error: null });
    try {
      const folderIds = get().selectedFolderIds;
      const photoIds = get().selectedPhotoIds;
      const currentId = get().currentFolderId;

      // Delete folders
      for (const folderId of folderIds) {
        await folderMgr.deleteFolder(folderId);
      }

      // Delete photos
      await photoMgr.batchDeletePhotos(currentId, photoIds);

      await get().refreshCurrentFolder();
      set({ selectedFolderIds: [], selectedPhotoIds: [], isSelectionMode: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete items',
      });
    }
  },

  // Batch move selected items
  batchMoveSelected: async (targetFolderId: string | null) => {
    set({ error: null });
    try {
      const folderIds = get().selectedFolderIds;
      const photoIds = get().selectedPhotoIds;
      const currentId = get().currentFolderId;

      // Move folders
      for (const folderId of folderIds) {
        await folderMgr.moveFolder(folderId, targetFolderId);
      }

      // Move photos
      await photoMgr.batchMovePhotos(currentId, photoIds, targetFolderId);

      await get().refreshCurrentFolder();
      set({ selectedFolderIds: [], selectedPhotoIds: [], isSelectionMode: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to move items',
      });
    }
  },

  // Set error
  setError: (error: string | null) => {
    set({ error });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));
