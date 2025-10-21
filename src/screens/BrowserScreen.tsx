import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  Pressable,
  Image,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Folder, Photo } from '../types';
import { useAppStore } from '../store/appStore';
import * as Haptics from 'expo-haptics';
import { exportMixedAsZip } from '../utils/zipExport';

type BrowserScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Browser'>;
type BrowserScreenRouteProp = RouteProp<RootStackParamList, 'Browser'>;

interface Props {
  navigation: BrowserScreenNavigationProp;
  route: BrowserScreenRouteProp;
}

type BrowserItem = { type: 'folder'; data: Folder } | { type: 'photo'; data: Photo };

export default function BrowserScreen({ navigation, route }: Props) {
  const { folderId } = route.params;

  const {
    currentFolderContents,
    folderPath,
    navigateToFolder,
    navigateUp,
    createFolder,
    deleteFolder,
    renameFolder,
    deletePhoto,
    renamePhoto,
    isSelectionMode,
    selectedFolderIds,
    selectedPhotoIds,
    toggleSelectionMode,
    toggleFolderSelection,
    togglePhotoSelection,
    clearSelection,
    selectAll,
    batchDeleteSelected,
  } = useAppStore();

  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingItem, setEditingItem] = useState<{ type: 'folder' | 'photo'; id: string; name: string } | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    navigateToFolder(folderId);
  }, [folderId]);

  useEffect(() => {
    // Update header with breadcrumb
    const pathText = folderPath.length === 0
      ? 'Root'
      : folderPath.map(f => f.name).join(' > ');

    navigation.setOptions({
      title: pathText,
      headerRight: () => (
        <View style={styles.headerRight}>
          {isSelectionMode && (
            <>
              <TouchableOpacity onPress={selectAll} style={styles.headerButton}>
                <Text style={styles.headerButtonText}>Select All</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={clearSelection} style={styles.headerButton}>
                <Text style={styles.headerButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
          {!isSelectionMode && (currentFolderContents.folders.length > 0 || currentFolderContents.photos.length > 0) && (
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                toggleSelectionMode();
              }}
              style={styles.headerButton}
            >
              <Text style={styles.headerButtonText}>Select</Text>
            </TouchableOpacity>
          )}
        </View>
      ),
      headerLeft: folderPath.length > 0 ? () => (
        <TouchableOpacity onPress={navigateUp} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      ) : undefined,
    });
  }, [isSelectionMode, currentFolderContents, folderPath]);

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      Alert.alert('Error', 'Please enter a folder name');
      return;
    }

    await createFolder(newFolderName.trim());
    setNewFolderName('');
    setIsCreateModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleFolderPress = (folder: Folder) => {
    if (isSelectionMode) {
      Haptics.selectionAsync();
      toggleFolderSelection(folder.id);
    } else {
      navigation.push('Browser', { folderId: folder.id });
    }
  };

  const handlePhotoPress = (photo: Photo) => {
    if (isSelectionMode) {
      Haptics.selectionAsync();
      togglePhotoSelection(photo.id);
    } else {
      navigation.navigate('PhotoDetail', { photoId: photo.id, folderId: photo.folderId });
    }
  };

  const handleItemLongPress = (item: BrowserItem) => {
    if (!isSelectionMode) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      toggleSelectionMode();

      if (item.type === 'folder') {
        toggleFolderSelection(item.data.id);
      } else {
        togglePhotoSelection(item.data.id);
      }
    }
  };

  const showItemOptions = (item: BrowserItem) => {
    const name = item.type === 'folder' ? item.data.name : item.data.name;
    const id = item.data.id;

    Alert.alert(`${item.type === 'folder' ? 'Folder' : 'Photo'} Options`, name, [
      {
        text: 'Rename',
        onPress: () => {
          setEditingItem({ type: item.type, id, name });
          setEditName(name);
        },
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => handleDeleteItem(item),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleDeleteItem = (item: BrowserItem) => {
    const name = item.type === 'folder' ? item.data.name : item.data.name;

    Alert.alert(
      `Delete ${item.type === 'folder' ? 'Folder' : 'Photo'}`,
      `Are you sure you want to delete "${name}"?${
        item.type === 'folder' ? ' This will delete all contents inside.' : ''
      }`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (item.type === 'folder') {
              await deleteFolder(item.data.id);
            } else {
              await deletePhoto(item.data.id);
            }
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleRename = async () => {
    if (!editName.trim() || !editingItem) return;

    if (editingItem.type === 'folder') {
      await renameFolder(editingItem.id, editName.trim());
    } else {
      await renamePhoto(editingItem.id, editName.trim());
    }

    setEditingItem(null);
    setEditName('');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDeleteSelected = () => {
    const totalSelected = selectedFolderIds.length + selectedPhotoIds.length;

    Alert.alert(
      'Delete Selected',
      `Are you sure you want to delete ${totalSelected} item${totalSelected === 1 ? '' : 's'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await batchDeleteSelected();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleExportSelected = async () => {
    try {
      const selectedFolders = currentFolderContents.folders
        .filter(f => selectedFolderIds.includes(f.id))
        .map(f => ({ id: f.id, name: f.name }));

      const selectedPhotos = currentFolderContents.photos
        .filter(p => selectedPhotoIds.includes(p.id));

      await exportMixedAsZip(selectedFolders, selectedPhotos);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      Alert.alert('Error', 'Failed to export selection');
    }
  };

  const renderItem = ({ item }: { item: BrowserItem }) => {
    const isSelected = item.type === 'folder'
      ? selectedFolderIds.includes(item.data.id)
      : selectedPhotoIds.includes(item.data.id);

    if (item.type === 'folder') {
      const folder = item.data;
      return (
        <TouchableOpacity
          style={[styles.listItem, isSelected && styles.listItemSelected]}
          onPress={() => handleFolderPress(folder)}
          onLongPress={() => handleItemLongPress(item)}
        >
          <View style={styles.itemContent}>
            <Text style={styles.folderIcon}>📁</Text>
            <View style={styles.itemText}>
              <Text style={styles.itemName}>{folder.name}</Text>
              <Text style={styles.itemDate}>
                {new Date(folder.updatedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
          {!isSelectionMode && (
            <TouchableOpacity
              onPress={() => showItemOptions(item)}
              style={styles.menuButton}
            >
              <Text style={styles.menuDots}>⋮</Text>
            </TouchableOpacity>
          )}
          {isSelectionMode && isSelected && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </TouchableOpacity>
      );
    } else {
      const photo = item.data;
      return (
        <TouchableOpacity
          style={[styles.listItem, isSelected && styles.listItemSelected]}
          onPress={() => handlePhotoPress(photo)}
          onLongPress={() => handleItemLongPress(item)}
        >
          <View style={styles.itemContent}>
            <Image source={{ uri: photo.uri }} style={styles.photoThumbnail} />
            <View style={styles.itemText}>
              <Text style={styles.itemName}>{photo.name}</Text>
              <Text style={styles.itemDate}>
                {new Date(photo.capturedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
          {!isSelectionMode && (
            <TouchableOpacity
              onPress={() => showItemOptions(item)}
              style={styles.menuButton}
            >
              <Text style={styles.menuDots}>⋮</Text>
            </TouchableOpacity>
          )}
          {isSelectionMode && isSelected && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </TouchableOpacity>
      );
    }
  };

  const items: BrowserItem[] = [
    ...currentFolderContents.folders.map(f => ({ type: 'folder' as const, data: f })),
    ...currentFolderContents.photos.map(p => ({ type: 'photo' as const, data: p })),
  ];

  return (
    <View style={styles.container}>
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Empty folder</Text>
          <Text style={styles.emptySubtext}>
            Create a folder or take a photo to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => `${item.type}_${item.data.id}`}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
        />
      )}

      {isSelectionMode && (selectedFolderIds.length > 0 || selectedPhotoIds.length > 0) && (
        <View style={styles.selectionBar}>
          <Text style={styles.selectionCount}>
            {selectedFolderIds.length + selectedPhotoIds.length} selected
          </Text>
          <View style={styles.selectionActions}>
            <TouchableOpacity style={styles.selectionButton} onPress={handleExportSelected}>
              <Text style={styles.selectionButtonText}>Export ZIP</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.selectionButton, styles.deleteButton]}
              onPress={handleDeleteSelected}
            >
              <Text style={[styles.selectionButtonText, styles.deleteButtonText]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {!isSelectionMode && (
        <View style={styles.fabContainer}>
          <TouchableOpacity
            style={[styles.fab, styles.fabSecondary]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setIsCreateModalVisible(true);
            }}
          >
            <Text style={styles.fabText}>📁+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.fab}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              navigation.navigate('Camera', { folderId });
            }}
          >
            <Text style={styles.fabText}>📷</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Create Folder Modal */}
      <Modal
        visible={isCreateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCreateModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setIsCreateModalVisible(false)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>New Folder</Text>
            <TextInput
              style={styles.input}
              placeholder="Folder name"
              value={newFolderName}
              onChangeText={setNewFolderName}
              autoFocus
              onSubmitEditing={handleCreateFolder}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setIsCreateModalVisible(false);
                  setNewFolderName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.createButton]}
                onPress={handleCreateFolder}
              >
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Rename Modal */}
      <Modal
        visible={editingItem !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingItem(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setEditingItem(null)}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>
              Rename {editingItem?.type === 'folder' ? 'Folder' : 'Photo'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={editName}
              onChangeText={setEditName}
              autoFocus
              onSubmitEditing={handleRename}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setEditingItem(null);
                  setEditName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.createButton]}
                onPress={handleRename}
              >
                <Text style={styles.createButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerRight: {
    flexDirection: 'row',
    marginRight: 8,
  },
  headerButton: {
    marginLeft: 12,
  },
  headerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    marginLeft: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    marginVertical: 4,
    marginHorizontal: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  listItemSelected: {
    backgroundColor: '#e3f2fd',
    borderWidth: 2,
    borderColor: '#2563eb',
  },
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  folderIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  photoThumbnail: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 12,
  },
  itemText: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
  },
  menuButton: {
    padding: 4,
  },
  menuDots: {
    fontSize: 20,
    color: '#666',
  },
  checkmark: {
    fontSize: 24,
    color: '#2563eb',
    fontWeight: 'bold',
  },
  selectionBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  selectionActions: {
    flexDirection: 'row',
    gap: 12,
  },
  selectionButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#2563eb',
  },
  selectionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
  },
  deleteButtonText: {
    color: '#fff',
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    gap: 12,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  fabSecondary: {
    backgroundColor: '#059669',
  },
  fabText: {
    fontSize: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  createButton: {
    backgroundColor: '#2563eb',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
