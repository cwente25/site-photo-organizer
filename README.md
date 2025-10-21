# Site Photo Organizer

A mobile application for field workers to capture and organize site photos with immediate naming and folder organization. Built with React Native and Expo.

## Features

### Core Functionality
- **Project Management**: Create, rename, and delete project folders for different job sites
- **Camera Integration**: In-app camera with flash controls (on/off/auto) and front/rear camera switching
- **Immediate Photo Naming**: Name photos right after capture with a quick modal workflow
- **Photo Organization**: View photos in a grid layout, rename, delete, or move photos between folders
- **Batch Operations**: Multi-select mode for batch rename, delete, and move operations
- **Export & Share**: Share photos via native share sheet
- **Offline First**: All features work completely offline with local storage

### Technical Features
- TypeScript for type safety
- Zustand for state management
- React Navigation for screen navigation
- Expo Camera for camera functionality
- Expo File System for local file operations
- Haptic feedback for better UX
- Portrait orientation optimized

## Installation

### Prerequisites
- Node.js 18 or higher
- npm or yarn
- Expo CLI (optional, but recommended)
- iOS Simulator (Mac only) or Android Emulator
- Physical device with Expo Go app (for testing)

### Setup

1. Clone or navigate to the project directory:
```bash
cd site-photo-organizer
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on a device:
   - **iOS Simulator** (Mac only):
     ```bash
     npm run ios
     ```

   - **Android Emulator**:
     ```bash
     npm run android
     ```

   - **Physical Device**: Scan the QR code with Expo Go app

## Usage

### Creating a Project
1. On the home screen, tap the **+** button
2. Enter a project name (e.g., "Site A Construction")
3. Tap **Create**

### Taking Photos
1. Open a project
2. Tap the **camera button** (📷)
3. Adjust flash settings if needed (⚡)
4. Take the photo
5. Enter a name for the photo in the modal that appears
6. Tap **Save** or **Retake**

### Managing Photos
- **View Photo**: Tap on any photo in the grid
- **Rename Photo**: Long press a photo or open photo details and tap "Rename"
- **Delete Photo**: Long press, select, and tap "Delete"
- **Move Photo**: Long press, select, and tap "Move" to choose destination project
- **Share Photo**: Open photo details and tap "Share"

### Batch Operations
1. Tap **Select** in the top right of the project screen
2. Tap photos to select multiple
3. Use **Select All** to select all photos
4. Use **Move** or **Delete** buttons at the bottom
5. Tap **Cancel** to exit selection mode

### Managing Projects
- **Rename Project**: Long press on a project card or tap the ⋮ menu
- **Delete Project**: Long press on a project card and select "Delete" (deletes all photos)

## Project Structure

```
site-photo-organizer/
├── src/
│   ├── screens/           # Screen components
│   │   ├── HomeScreen.tsx
│   │   ├── ProjectScreen.tsx
│   │   ├── CameraScreen.tsx
│   │   └── PhotoDetailScreen.tsx
│   ├── navigation/        # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── store/            # Zustand state management
│   │   └── appStore.ts
│   ├── types/            # TypeScript type definitions
│   │   └── index.ts
│   └── utils/            # Utility functions
│       └── fileSystem.ts # File system operations
├── App.tsx               # Root component
├── app.json              # Expo configuration
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript configuration
```

## File System Structure

All data is stored locally in the app's document directory:

```
App Documents Directory/
├── projects/
│   ├── project_1/
│   │   ├── metadata.json
│   │   ├── photo_name_timestamp.jpg
│   │   └── another_photo_timestamp.jpg
│   └── project_2/
│       ├── metadata.json
│       └── photo_timestamp.jpg
└── app_config.json
```

## Data Models

### Project
```typescript
{
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  photoCount: number;
}
```

### Photo
```typescript
{
  id: string;
  name: string;              // User-provided name
  filename: string;          // Stored filename
  projectId: string;
  capturedAt: string;
  fileSize: number;
  uri: string;               // Local file path
}
```

## Permissions

The app requires the following permissions:

### iOS
- Camera access
- Photo library access

### Android
- CAMERA
- READ_EXTERNAL_STORAGE
- WRITE_EXTERNAL_STORAGE
- READ_MEDIA_IMAGES

Permissions are requested on first use.

## Development Phases

### Phase 1 - MVP ✅
- Basic folder CRUD operations
- Camera with flash controls
- Immediate photo naming
- Simple grid view

### Phase 2 - Organization ✅
- Rename/delete photos
- Move photos between folders
- Batch operations (multi-select, batch delete, batch move)

### Phase 3 - Polish ✅
- Export/share functionality
- Enhanced UI/UX with haptic feedback
- Long press interactions
- Permission handling
- Error handling

### Future Enhancements (Optional)
- Photo compression for storage optimization
- Image thumbnail caching
- Export folder as ZIP
- Save to device gallery with album creation
- Batch rename with prefix/suffix
- Recent photo names for quick selection
- Pull to refresh
- Photo metadata (GPS location, timestamps)
- Search and filter photos

## Performance Considerations

- Images are stored at 0.8 quality to balance file size and quality
- Photo grid uses FlatList for efficient rendering
- Images are loaded on demand
- Portrait orientation locked for better field use

## Troubleshooting

### Camera not working
- Ensure camera permissions are granted in device settings
- Restart the app after granting permissions

### Photos not saving
- Check available storage space
- Ensure write permissions are granted

### App crashing on photo capture
- Try reducing photo quality in CameraScreen.tsx
- Check device compatibility with Expo Camera

## Building for Production

### iOS
```bash
eas build --platform ios
```

### Android
```bash
eas build --platform android
```

Note: You'll need to set up EAS (Expo Application Services) for production builds.

## Technologies Used

- **React Native**: Cross-platform mobile framework
- **Expo**: Development platform and tools
- **TypeScript**: Type-safe JavaScript
- **Zustand**: Lightweight state management
- **React Navigation**: Navigation library
- **Expo Camera**: Camera functionality
- **Expo File System**: Local file storage
- **Expo Haptics**: Haptic feedback
- **Expo Sharing**: Share functionality

## License

This project is for educational and commercial use.

## Support

For issues or questions, please refer to:
- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation Documentation](https://reactnavigation.org/)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
