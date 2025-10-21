export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null = root folder
  createdAt: string;
  updatedAt: string;
}

export interface Photo {
  id: string;
  name: string;
  filename: string;
  folderId: string | null; // null = root folder
  capturedAt: string;
  fileSize: number;
  uri: string;
}

export interface AppConfig {
  version: string;
  lastOpened: string;
}

export type FlashMode = 'on' | 'off' | 'auto';

export type CameraType = 'front' | 'back';

export interface FolderContents {
  folders: Folder[];
  photos: Photo[];
}

export interface FolderMetadata extends Folder {
  folders: Folder[];
  photos: Photo[];
}

export type BrowserItem = Folder | Photo;

// Navigation types
export type RootStackParamList = {
  Browser: { folderId: string | null }; // null = root
  Camera: { folderId: string | null };
  PhotoDetail: { photoId: string; folderId: string | null };
};
