import JSZip from 'jszip';
import { File, Directory, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Folder, Photo } from '../types';
import { loadFolderMetadata, getFolderDir } from './folderManager';

/**
 * Add folder contents to ZIP recursively
 */
const addFolderToZip = async (
  zip: JSZip,
  folderId: string | null,
  folderPath: string = ''
): Promise<void> => {
  const metadata = await loadFolderMetadata(folderId);
  if (!metadata) return;

  // Add photos in this folder
  for (const photo of metadata.photos) {
    try {
      const photoFile = new File(photo.uri);
      if (photoFile.exists) {
        const photoData = await photoFile.bytes();
        const photoPath = folderPath ? `${folderPath}/${photo.filename}` : photo.filename;
        zip.file(photoPath, photoData);
      }
    } catch (error) {
      console.error(`Error adding photo ${photo.name} to ZIP:`, error);
    }
  }

  // Add subfolders recursively
  for (const subfolder of metadata.folders) {
    const subfolderPath = folderPath ? `${folderPath}/${subfolder.name}` : subfolder.name;
    await addFolderToZip(zip, subfolder.id, subfolderPath);
  }
};

/**
 * Export folders as ZIP file
 */
export const exportFoldersAsZip = async (
  folderIds: string[],
  folderNames: string[]
): Promise<void> => {
  try {
    const zip = new JSZip();

    // Add each selected folder to the ZIP
    for (let i = 0; i < folderIds.length; i++) {
      const folderId = folderIds[i];
      const folderName = folderNames[i];
      await addFolderToZip(zip, folderId, folderName);
    }

    // Generate ZIP file
    const zipData = await zip.generateAsync({
      type: 'base64',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    // Save ZIP to temp directory
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const zipFilename = `export_${timestamp}.zip`;
    const zipFile = new File(Paths.cache, zipFilename);

    // Write the base64 data to file
    zipFile.write(zipData, { encoding: 'base64' });

    // Share the ZIP file
    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(zipFile.uri, {
        dialogTitle: 'Export Folders',
        mimeType: 'application/zip',
        UTI: 'public.zip-archive',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }

    // Clean up temp file after a delay
    setTimeout(() => {
      try {
        if (zipFile.exists) {
          zipFile.delete();
        }
      } catch (error) {
        console.error('Error cleaning up temp ZIP file:', error);
      }
    }, 60000); // Delete after 1 minute
  } catch (error) {
    console.error('Error exporting folders as ZIP:', error);
    throw error;
  }
};

/**
 * Export selected photos as ZIP
 */
export const exportPhotosAsZip = async (
  photos: Photo[],
  zipName: string = 'photos'
): Promise<void> => {
  try {
    const zip = new JSZip();

    // Add each photo to ZIP
    for (const photo of photos) {
      try {
        const photoFile = new File(photo.uri);
        if (photoFile.exists) {
          const photoData = await photoFile.bytes();
          zip.file(photo.filename, photoData);
        }
      } catch (error) {
        console.error(`Error adding photo ${photo.name}:`, error);
      }
    }

    // Generate and share ZIP
    const zipData = await zip.generateAsync({
      type: 'base64',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const zipFilename = `${zipName}_${timestamp}.zip`;
    const zipFile = new File(Paths.cache, zipFilename);

    zipFile.write(zipData, { encoding: 'base64' });

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(zipFile.uri, {
        dialogTitle: 'Export Photos',
        mimeType: 'application/zip',
        UTI: 'public.zip-archive',
      });
    }

    // Clean up
    setTimeout(() => {
      try {
        if (zipFile.exists) {
          zipFile.delete();
        }
      } catch (error) {
        console.error('Error cleaning up temp ZIP file:', error);
      }
    }, 60000);
  } catch (error) {
    console.error('Error exporting photos as ZIP:', error);
    throw error;
  }
};

/**
 * Export mixed selection (folders and photos) as ZIP
 */
export const exportMixedAsZip = async (
  folders: { id: string; name: string }[],
  photos: Photo[]
): Promise<void> => {
  try {
    const zip = new JSZip();

    // Add folders
    for (const folder of folders) {
      await addFolderToZip(zip, folder.id, folder.name);
    }

    // Add loose photos to root of ZIP
    for (const photo of photos) {
      try {
        const photoFile = new File(photo.uri);
        if (photoFile.exists) {
          const photoData = await photoFile.bytes();
          zip.file(photo.filename, photoData);
        }
      } catch (error) {
        console.error(`Error adding photo ${photo.name}:`, error);
      }
    }

    // Generate and share
    const zipData = await zip.generateAsync({
      type: 'base64',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const zipFilename = `export_${timestamp}.zip`;
    const zipFile = new File(Paths.cache, zipFilename);

    zipFile.write(zipData, { encoding: 'base64' });

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(zipFile.uri, {
        dialogTitle: 'Export Selection',
        mimeType: 'application/zip',
        UTI: 'public.zip-archive',
      });
    }

    // Clean up
    setTimeout(() => {
      try {
        if (zipFile.exists) {
          zipFile.delete();
        }
      } catch (error) {
        console.error('Error cleaning up temp ZIP file:', error);
      }
    }, 60000);
  } catch (error) {
    console.error('Error exporting mixed selection as ZIP:', error);
    throw error;
  }
};
