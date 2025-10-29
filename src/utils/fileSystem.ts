import { File, Directory, Paths } from 'expo-file-system';
import { Project, Photo, AppConfig, ProjectMetadata } from '../types';

const BASE_DIR = new Directory(Paths.document, 'projects');
const CONFIG_FILE_PATH = 'app_config.json';

/**
 * Initialize the file system structure
 */
export const initializeFileSystem = async (): Promise<void> => {
  try {
    if (!BASE_DIR.exists) {
      BASE_DIR.create();
    }

    const configFile = new File(Paths.document, CONFIG_FILE_PATH);
    if (!configFile.exists) {
      const config: AppConfig = {
        version: '1.0.0',
        lastOpened: new Date().toISOString(),
      };
      configFile.write(JSON.stringify(config, null, 2));
    }
  } catch (error) {
    console.error('Error initializing file system:', error);
    throw error;
  }
};

/**
 * Get the project directory
 */
export const getProjectDir = (projectId: string): Directory => {
  return new Directory(BASE_DIR, projectId);
};

/**
 * Get the metadata file for a project
 */
export const getMetadataFile = (projectId: string): File => {
  return new File(getProjectDir(projectId), 'metadata.json');
};

/**
 * Create a new project
 */
export const createProject = async (project: Project): Promise<void> => {
  try {
    const projectDir = getProjectDir(project.id);
    projectDir.create();

    const metadata: ProjectMetadata = {
      ...project,
      photos: [],
    };

    const metadataFile = getMetadataFile(project.id);
    metadataFile.write(JSON.stringify(metadata, null, 2));
  } catch (error) {
    console.error('Error creating project:', error);
    throw error;
  }
};

/**
 * Load all projects
 */
export const loadProjects = async (): Promise<Project[]> => {
  try {
    if (!BASE_DIR.exists) {
      await initializeFileSystem();
      return [];
    }

    const contents = BASE_DIR.list();
    const projects: Project[] = [];

    for (const item of contents) {
      if (item instanceof Directory) {
        try {
          const metadataFile = new File(item, 'metadata.json');

          if (metadataFile.exists) {
            const metadataContent = await metadataFile.text();
            const metadata: ProjectMetadata = JSON.parse(metadataContent);

            projects.push({
              id: metadata.id,
              name: metadata.name,
              createdAt: metadata.createdAt,
              updatedAt: metadata.updatedAt,
              photoCount: metadata.photos.length,
            });
          }
        } catch (error) {
          console.error(`Error loading project ${item.name}:`, error);
        }
      }
    }

    return projects.sort((a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch (error) {
    console.error('Error loading projects:', error);
    return [];
  }
};

/**
 * Load a single project with its photos
 */
export const loadProject = async (projectId: string): Promise<ProjectMetadata | null> => {
  try {
    const metadataFile = getMetadataFile(projectId);

    if (!metadataFile.exists) {
      return null;
    }

    const metadataContent = await metadataFile.text();
    const metadata: ProjectMetadata = JSON.parse(metadataContent);

    return metadata;
  } catch (error) {
    console.error('Error loading project:', error);
    return null;
  }
};

/**
 * Update project metadata
 */
export const updateProject = async (projectId: string, updates: Partial<Project>): Promise<void> => {
  try {
    const metadata = await loadProject(projectId);
    if (!metadata) {
      throw new Error('Project not found');
    }

    const updatedMetadata: ProjectMetadata = {
      ...metadata,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    const metadataFile = getMetadataFile(projectId);
    metadataFile.write(JSON.stringify(updatedMetadata, null, 2));
  } catch (error) {
    console.error('Error updating project:', error);
    throw error;
  }
};

/**
 * Delete a project and all its photos
 */
export const deleteProject = async (projectId: string): Promise<void> => {
  try {
    const projectDir = getProjectDir(projectId);
    if (projectDir.exists) {
      projectDir.delete();
    }
  } catch (error) {
    console.error('Error deleting project:', error);
    throw error;
  }
};

/**
 * Save a photo to a project
 */
export const savePhoto = async (
  projectId: string,
  photoUri: string,
  photoName: string
): Promise<Photo> => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${photoName}_${timestamp}.jpg`;
    const projectDir = getProjectDir(projectId);

    // Ensure project directory exists
    if (!projectDir.exists) {
      projectDir.create();
    }

    // Copy photo to project directory
    const sourceFile = new File(photoUri);
    const destinationFile = new File(projectDir, filename);
    await sourceFile.copy(destinationFile);

    const photo: Photo = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: photoName,
      filename,
      projectId,
      capturedAt: new Date().toISOString(),
      fileSize: destinationFile.size || 0,
      uri: destinationFile.uri,
    };

    // Update project metadata
    const metadata = await loadProject(projectId);
    if (metadata) {
      metadata.photos.push(photo);
      metadata.photoCount = metadata.photos.length;
      metadata.updatedAt = new Date().toISOString();

      const metadataFile = getMetadataFile(projectId);
      metadataFile.write(JSON.stringify(metadata, null, 2));
    }

    return photo;
  } catch (error) {
    console.error('Error saving photo:', error);
    throw error;
  }
};

/**
 * Delete a photo from a project
 */
export const deletePhoto = async (projectId: string, photoId: string): Promise<void> => {
  try {
    const metadata = await loadProject(projectId);
    if (!metadata) {
      throw new Error('Project not found');
    }

    const photo = metadata.photos.find(p => p.id === photoId);
    if (!photo) {
      throw new Error('Photo not found');
    }

    // Delete physical file
    const photoFile = new File(photo.uri);
    if (photoFile.exists) {
      photoFile.delete();
    }

    // Update metadata
    metadata.photos = metadata.photos.filter(p => p.id !== photoId);
    metadata.photoCount = metadata.photos.length;
    metadata.updatedAt = new Date().toISOString();

    const metadataFile = getMetadataFile(projectId);
    metadataFile.write(JSON.stringify(metadata, null, 2));
  } catch (error) {
    console.error('Error deleting photo:', error);
    throw error;
  }
};

/**
 * Rename a photo
 */
export const renamePhoto = async (
  projectId: string,
  photoId: string,
  newName: string
): Promise<void> => {
  try {
    const metadata = await loadProject(projectId);
    if (!metadata) {
      throw new Error('Project not found');
    }

    const photo = metadata.photos.find(p => p.id === photoId);
    if (!photo) {
      throw new Error('Photo not found');
    }

    // Update photo name in metadata
    photo.name = newName;
    metadata.updatedAt = new Date().toISOString();

    const metadataFile = getMetadataFile(projectId);
    metadataFile.write(JSON.stringify(metadata, null, 2));
  } catch (error) {
    console.error('Error renaming photo:', error);
    throw error;
  }
};

/**
 * Move photo to another project
 */
export const movePhoto = async (
  sourceProjectId: string,
  photoId: string,
  targetProjectId: string
): Promise<void> => {
  try {
    const sourceMetadata = await loadProject(sourceProjectId);
    const targetMetadata = await loadProject(targetProjectId);

    if (!sourceMetadata || !targetMetadata) {
      throw new Error('Project not found');
    }

    const photoIndex = sourceMetadata.photos.findIndex(p => p.id === photoId);
    if (photoIndex === -1) {
      throw new Error('Photo not found');
    }

    const photo = sourceMetadata.photos[photoIndex];
    const targetDir = getProjectDir(targetProjectId);

    // Move physical file
    const photoFile = new File(photo.uri);
    photoFile.move(targetDir);

    // Update photo metadata with new URI
    const movedFile = new File(targetDir, photo.filename);
    photo.projectId = targetProjectId;
    photo.uri = movedFile.uri;

    // Remove from source
    sourceMetadata.photos.splice(photoIndex, 1);
    sourceMetadata.photoCount = sourceMetadata.photos.length;
    sourceMetadata.updatedAt = new Date().toISOString();

    // Add to target
    targetMetadata.photos.push(photo);
    targetMetadata.photoCount = targetMetadata.photos.length;
    targetMetadata.updatedAt = new Date().toISOString();

    // Save both metadata files
    const sourceMetadataFile = getMetadataFile(sourceProjectId);
    sourceMetadataFile.write(JSON.stringify(sourceMetadata, null, 2));

    const targetMetadataFile = getMetadataFile(targetProjectId);
    targetMetadataFile.write(JSON.stringify(targetMetadata, null, 2));
  } catch (error) {
    console.error('Error moving photo:', error);
    throw error;
  }
};

/**
 * Batch delete photos
 */
export const batchDeletePhotos = async (
  projectId: string,
  photoIds: string[]
): Promise<void> => {
  try {
    for (const photoId of photoIds) {
      await deletePhoto(projectId, photoId);
    }
  } catch (error) {
    console.error('Error batch deleting photos:', error);
    throw error;
  }
};
