import { File, Directory, Paths } from 'expo-file-system';
import { Folder, Photo, FolderMetadata, FolderContents } from '../types';

const ROOT_DIR = new Directory(Paths.document, 'root');
const ROOT_METADATA_FILE = 'metadata.json';

/**
 * Initialize the root folder structure
 */
export const initializeRootFolder = async (): Promise<void> => {
  try {
    if (!ROOT_DIR.exists) {
      ROOT_DIR.create();
    }

    const metadataFile = new File(ROOT_DIR, ROOT_METADATA_FILE);
    if (!metadataFile.exists) {
      const rootMetadata: FolderMetadata = {
        id: 'root',
        name: 'Root',
        parentId: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        folders: [],
        photos: [],
      };
      metadataFile.write(JSON.stringify(rootMetadata, null, 2));
    }
  } catch (error) {
    console.error('Error initializing root folder:', error);
    throw error;
  }
};

/**
 * Get the directory for a folder
 */
export const getFolderDir = (folderId: string | null): Directory => {
  if (folderId === null || folderId === 'root') {
    return ROOT_DIR;
  }

  // For nested folders, we need to traverse the path
  // For now, we'll use a flat structure with folder IDs
  return new Directory(ROOT_DIR, folderId);
};

/**
 * Get the metadata file for a folder
 */
export const getFolderMetadataFile = (folderId: string | null): File => {
  const folderDir = getFolderDir(folderId);
  return new File(folderDir, ROOT_METADATA_FILE);
};

/**
 * Load folder metadata
 */
export const loadFolderMetadata = async (
  folderId: string | null
): Promise<FolderMetadata | null> => {
  try {
    const metadataFile = getFolderMetadataFile(folderId);

    if (!metadataFile.exists) {
      return null;
    }

    const content = await metadataFile.text();
    return JSON.parse(content);
  } catch (error) {
    console.error('Error loading folder metadata:', error);
    return null;
  }
};

/**
 * Save folder metadata
 */
export const saveFolderMetadata = async (metadata: FolderMetadata): Promise<void> => {
  try {
    const metadataFile = getFolderMetadataFile(metadata.id === 'root' ? null : metadata.id);
    metadataFile.write(JSON.stringify(metadata, null, 2));
  } catch (error) {
    console.error('Error saving folder metadata:', error);
    throw error;
  }
};

/**
 * Create a new folder
 */
export const createFolder = async (
  name: string,
  parentId: string | null
): Promise<Folder> => {
  try {
    const folder: Folder = {
      id: `folder_${Date.now()}`,
      name,
      parentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Create physical directory
    const folderDir = getFolderDir(folder.id);
    folderDir.create();

    // Create metadata file for new folder
    const newFolderMetadata: FolderMetadata = {
      ...folder,
      folders: [],
      photos: [],
    };
    await saveFolderMetadata(newFolderMetadata);

    // Update parent metadata
    const parentMetadata = await loadFolderMetadata(parentId);
    if (parentMetadata) {
      parentMetadata.folders.push(folder);
      parentMetadata.updatedAt = new Date().toISOString();
      await saveFolderMetadata(parentMetadata);
    }

    return folder;
  } catch (error) {
    console.error('Error creating folder:', error);
    throw error;
  }
};

/**
 * Get folder contents (folders and photos)
 */
export const getFolderContents = async (
  folderId: string | null
): Promise<FolderContents> => {
  try {
    const metadata = await loadFolderMetadata(folderId);

    if (!metadata) {
      return { folders: [], photos: [] };
    }

    return {
      folders: metadata.folders,
      photos: metadata.photos,
    };
  } catch (error) {
    console.error('Error getting folder contents:', error);
    return { folders: [], photos: [] };
  }
};

/**
 * Rename a folder
 */
export const renameFolder = async (folderId: string, newName: string): Promise<void> => {
  try {
    const metadata = await loadFolderMetadata(folderId);
    if (!metadata) {
      throw new Error('Folder not found');
    }

    metadata.name = newName;
    metadata.updatedAt = new Date().toISOString();
    await saveFolderMetadata(metadata);

    // Update parent's reference
    const parentMetadata = await loadFolderMetadata(metadata.parentId);
    if (parentMetadata) {
      const folderIndex = parentMetadata.folders.findIndex((f) => f.id === folderId);
      if (folderIndex !== -1) {
        parentMetadata.folders[folderIndex].name = newName;
        parentMetadata.updatedAt = new Date().toISOString();
        await saveFolderMetadata(parentMetadata);
      }
    }
  } catch (error) {
    console.error('Error renaming folder:', error);
    throw error;
  }
};

/**
 * Delete a folder and all its contents (recursive)
 */
export const deleteFolder = async (folderId: string): Promise<void> => {
  try {
    const metadata = await loadFolderMetadata(folderId);
    if (!metadata) {
      throw new Error('Folder not found');
    }

    // Delete physical directory (recursive)
    const folderDir = getFolderDir(folderId);
    if (folderDir.exists) {
      folderDir.delete();
    }

    // Remove from parent's metadata
    const parentMetadata = await loadFolderMetadata(metadata.parentId);
    if (parentMetadata) {
      parentMetadata.folders = parentMetadata.folders.filter((f) => f.id !== folderId);
      parentMetadata.updatedAt = new Date().toISOString();
      await saveFolderMetadata(parentMetadata);
    }
  } catch (error) {
    console.error('Error deleting folder:', error);
    throw error;
  }
};

/**
 * Move a folder to a different parent
 */
export const moveFolder = async (
  folderId: string,
  newParentId: string | null
): Promise<void> => {
  try {
    const metadata = await loadFolderMetadata(folderId);
    if (!metadata) {
      throw new Error('Folder not found');
    }

    const oldParentId = metadata.parentId;

    // Remove from old parent
    const oldParentMetadata = await loadFolderMetadata(oldParentId);
    if (oldParentMetadata) {
      oldParentMetadata.folders = oldParentMetadata.folders.filter(
        (f) => f.id !== folderId
      );
      oldParentMetadata.updatedAt = new Date().toISOString();
      await saveFolderMetadata(oldParentMetadata);
    }

    // Add to new parent
    const newParentMetadata = await loadFolderMetadata(newParentId);
    if (newParentMetadata) {
      const folder: Folder = {
        id: metadata.id,
        name: metadata.name,
        parentId: newParentId,
        createdAt: metadata.createdAt,
        updatedAt: new Date().toISOString(),
      };
      newParentMetadata.folders.push(folder);
      newParentMetadata.updatedAt = new Date().toISOString();
      await saveFolderMetadata(newParentMetadata);
    }

    // Update folder's metadata
    metadata.parentId = newParentId;
    metadata.updatedAt = new Date().toISOString();
    await saveFolderMetadata(metadata);
  } catch (error) {
    console.error('Error moving folder:', error);
    throw error;
  }
};

/**
 * Get folder path (for breadcrumbs)
 */
export const getFolderPath = async (
  folderId: string | null
): Promise<Folder[]> => {
  const path: Folder[] = [];

  let currentId = folderId;
  while (currentId !== null) {
    const metadata = await loadFolderMetadata(currentId);
    if (!metadata) break;

    path.unshift({
      id: metadata.id,
      name: metadata.name,
      parentId: metadata.parentId,
      createdAt: metadata.createdAt,
      updatedAt: metadata.updatedAt,
    });

    currentId = metadata.parentId;
  }

  return path;
};

/**
 * Get total count of items in folder (including subfolders)
 */
export const getFolderItemCount = async (folderId: string): Promise<number> => {
  try {
    const metadata = await loadFolderMetadata(folderId);
    if (!metadata) return 0;

    let count = metadata.photos.length;

    for (const subfolder of metadata.folders) {
      count += await getFolderItemCount(subfolder.id);
    }

    return count;
  } catch (error) {
    console.error('Error getting folder item count:', error);
    return 0;
  }
};
