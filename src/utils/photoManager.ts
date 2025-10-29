import { File } from 'expo-file-system';
import { Photo } from '../types';
import {
  getFolderDir,
  loadFolderMetadata,
  saveFolderMetadata,
} from './folderManager';

/**
 * Save a photo to a folder
 */
export const savePhoto = async (
  folderId: string | null,
  photoUri: string,
  photoName: string
): Promise<Photo> => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${photoName}_${timestamp}.jpg`;
    const folderDir = getFolderDir(folderId);

    // Ensure folder directory exists
    if (!folderDir.exists) {
      folderDir.create();
    }

    // Copy photo to folder directory
    const sourceFile = new File(photoUri);
    const destinationFile = new File(folderDir, filename);

    // Perform the copy operation
    await sourceFile.copy(destinationFile);

    const photo: Photo = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: photoName,
      filename,
      folderId,
      capturedAt: new Date().toISOString(),
      fileSize: destinationFile.size || 0,
      uri: destinationFile.uri,
    };

    // Update folder metadata
    const metadata = await loadFolderMetadata(folderId);
    if (metadata) {
      metadata.photos.push(photo);
      metadata.updatedAt = new Date().toISOString();
      await saveFolderMetadata(metadata);
    }

    return photo;
  } catch (error) {
    console.error('Error saving photo:', error);
    throw error;
  }
};

/**
 * Delete a photo from a folder
 */
export const deletePhoto = async (folderId: string | null, photoId: string): Promise<void> => {
  try {
    const metadata = await loadFolderMetadata(folderId);
    if (!metadata) {
      throw new Error('Folder not found');
    }

    const photo = metadata.photos.find((p) => p.id === photoId);
    if (!photo) {
      throw new Error('Photo not found');
    }

    // Delete physical file
    const photoFile = new File(photo.uri);
    if (photoFile.exists) {
      photoFile.delete();
    }

    // Update metadata
    metadata.photos = metadata.photos.filter((p) => p.id !== photoId);
    metadata.updatedAt = new Date().toISOString();
    await saveFolderMetadata(metadata);
  } catch (error) {
    console.error('Error deleting photo:', error);
    throw error;
  }
};

/**
 * Rename a photo
 */
export const renamePhoto = async (
  folderId: string | null,
  photoId: string,
  newName: string
): Promise<void> => {
  try {
    const metadata = await loadFolderMetadata(folderId);
    if (!metadata) {
      throw new Error('Folder not found');
    }

    const photo = metadata.photos.find((p) => p.id === photoId);
    if (!photo) {
      throw new Error('Photo not found');
    }

    // Update photo name in metadata
    photo.name = newName;
    metadata.updatedAt = new Date().toISOString();
    await saveFolderMetadata(metadata);
  } catch (error) {
    console.error('Error renaming photo:', error);
    throw error;
  }
};

/**
 * Move photo to another folder
 */
export const movePhoto = async (
  sourceFolderId: string | null,
  photoId: string,
  targetFolderId: string | null
): Promise<void> => {
  try {
    const sourceMetadata = await loadFolderMetadata(sourceFolderId);
    const targetMetadata = await loadFolderMetadata(targetFolderId);

    if (!sourceMetadata || !targetMetadata) {
      throw new Error('Folder not found');
    }

    const photoIndex = sourceMetadata.photos.findIndex((p) => p.id === photoId);
    if (photoIndex === -1) {
      throw new Error('Photo not found');
    }

    const photo = sourceMetadata.photos[photoIndex];
    const targetDir = getFolderDir(targetFolderId);

    // Move physical file
    const photoFile = new File(photo.uri);
    photoFile.move(targetDir);

    // Update photo metadata with new URI and folderId
    const movedFile = new File(targetDir, photo.filename);
    photo.folderId = targetFolderId;
    photo.uri = movedFile.uri;

    // Remove from source
    sourceMetadata.photos.splice(photoIndex, 1);
    sourceMetadata.updatedAt = new Date().toISOString();

    // Add to target
    targetMetadata.photos.push(photo);
    targetMetadata.updatedAt = new Date().toISOString();

    // Save both metadata files
    await saveFolderMetadata(sourceMetadata);
    await saveFolderMetadata(targetMetadata);
  } catch (error) {
    console.error('Error moving photo:', error);
    throw error;
  }
};

/**
 * Batch delete photos
 */
export const batchDeletePhotos = async (
  folderId: string | null,
  photoIds: string[]
): Promise<void> => {
  try {
    for (const photoId of photoIds) {
      await deletePhoto(folderId, photoId);
    }
  } catch (error) {
    console.error('Error batch deleting photos:', error);
    throw error;
  }
};

/**
 * Batch move photos
 */
export const batchMovePhotos = async (
  sourceFolderId: string | null,
  photoIds: string[],
  targetFolderId: string | null
): Promise<void> => {
  try {
    for (const photoId of photoIds) {
      await movePhoto(sourceFolderId, photoId, targetFolderId);
    }
  } catch (error) {
    console.error('Error batch moving photos:', error);
    throw error;
  }
};

/**
 * Get a specific photo
 */
export const getPhoto = async (
  folderId: string | null,
  photoId: string
): Promise<Photo | null> => {
  try {
    const metadata = await loadFolderMetadata(folderId);
    if (!metadata) return null;

    return metadata.photos.find((p) => p.id === photoId) || null;
  } catch (error) {
    console.error('Error getting photo:', error);
    return null;
  }
};
