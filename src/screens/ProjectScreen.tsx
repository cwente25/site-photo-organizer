import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Pressable,
  TextInput,
  Dimensions,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { useAppStore } from '../store/appStore';
import * as Haptics from 'expo-haptics';

type ProjectScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Project'>;
type ProjectScreenRouteProp = RouteProp<RootStackParamList, 'Project'>;

interface Props {
  navigation: ProjectScreenNavigationProp;
  route: ProjectScreenRouteProp;
}

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const ITEM_SPACING = 4;
const ITEM_SIZE = (width - ITEM_SPACING * (COLUMN_COUNT + 1)) / COLUMN_COUNT;

export default function ProjectScreen({ navigation, route }: Props) {
  const { projectId, projectName } = route.params;

  const {
    currentProject,
    loadCurrentProject,
    deletePhoto,
    renamePhoto,
    isSelectionMode,
    selectedPhotoIds,
    toggleSelectionMode,
    togglePhotoSelection,
    clearSelection,
    selectAllPhotos,
    batchDeletePhotos,
    projects,
  } = useAppStore();

  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [moveModalVisible, setMoveModalVisible] = useState(false);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [editPhotoName, setEditPhotoName] = useState('');

  useEffect(() => {
    loadCurrentProject(projectId);
  }, [projectId]);

  useEffect(() => {
    // Update header based on selection mode
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerRight}>
          {isSelectionMode && (
            <>
              <TouchableOpacity onPress={selectAllPhotos} style={styles.headerButton}>
                <Text style={styles.headerButtonText}>Select All</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={clearSelection} style={styles.headerButton}>
                <Text style={styles.headerButtonText}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
          {!isSelectionMode && currentProject && currentProject.photos.length > 0 && (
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
    });
  }, [isSelectionMode, currentProject]);

  const handlePhotoPress = (photoId: string) => {
    if (isSelectionMode) {
      Haptics.selectionAsync();
      togglePhotoSelection(photoId);
    } else {
      navigation.navigate('PhotoDetail', { photoId, projectId });
    }
  };

  const handlePhotoLongPress = (photoId: string) => {
    if (!isSelectionMode) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      toggleSelectionMode();
      togglePhotoSelection(photoId);
    }
  };

  const handleDeleteSelected = () => {
    Alert.alert(
      'Delete Photos',
      `Are you sure you want to delete ${selectedPhotoIds.length} ${
        selectedPhotoIds.length === 1 ? 'photo' : 'photos'
      }?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await batchDeletePhotos(projectId);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleMoveSelected = () => {
    setMoveModalVisible(true);
  };

  const handleRenamePhoto = (photoId: string, currentName: string) => {
    setEditingPhotoId(photoId);
    setEditPhotoName(currentName);
    setRenameModalVisible(true);
  };

  const savePhotoRename = async () => {
    if (!editingPhotoId || !editPhotoName.trim()) return;

    await renamePhoto(projectId, editingPhotoId, editPhotoName.trim());
    setRenameModalVisible(false);
    setEditingPhotoId(null);
    setEditPhotoName('');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const renderPhotoItem = ({ item }: { item: typeof currentProject.photos[0] }) => {
    const isSelected = selectedPhotoIds.includes(item.id);

    return (
      <TouchableOpacity
        style={[styles.photoItem, isSelected && styles.photoItemSelected]}
        onPress={() => handlePhotoPress(item.id)}
        onLongPress={() => handlePhotoLongPress(item.id)}
        activeOpacity={0.7}
      >
        <Image source={{ uri: item.uri }} style={styles.photoImage} />
        {isSelectionMode && (
          <View style={styles.selectionOverlay}>
            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
              {isSelected && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </View>
        )}
        {!isSelectionMode && (
          <View style={styles.photoInfo}>
            <Text style={styles.photoName} numberOfLines={1}>
              {item.name}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {!currentProject || currentProject.photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No photos yet</Text>
          <Text style={styles.emptySubtext}>
            Tap the camera button to take your first photo
          </Text>
        </View>
      ) : (
        <FlatList
          data={currentProject.photos}
          keyExtractor={(item) => item.id}
          renderItem={renderPhotoItem}
          numColumns={COLUMN_COUNT}
          contentContainerStyle={styles.gridContainer}
          columnWrapperStyle={styles.row}
        />
      )}

      {isSelectionMode && selectedPhotoIds.length > 0 && (
        <View style={styles.selectionBar}>
          <Text style={styles.selectionCount}>
            {selectedPhotoIds.length} selected
          </Text>
          <View style={styles.selectionActions}>
            <TouchableOpacity
              style={styles.selectionButton}
              onPress={handleMoveSelected}
            >
              <Text style={styles.selectionButtonText}>Move</Text>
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
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            navigation.navigate('Camera', { projectId });
          }}
        >
          <Text style={styles.fabText}>📷</Text>
        </TouchableOpacity>
      )}

      {/* Rename Modal */}
      <Modal
        visible={renameModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setRenameModalVisible(false)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Rename Photo</Text>
            <TextInput
              style={styles.input}
              placeholder="Photo name"
              value={editPhotoName}
              onChangeText={setEditPhotoName}
              autoFocus
              onSubmitEditing={savePhotoRename}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setRenameModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.createButton]}
                onPress={savePhotoRename}
              >
                <Text style={styles.createButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Move Modal */}
      <Modal
        visible={moveModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMoveModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMoveModalVisible(false)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Move to Project</Text>
            <View style={styles.projectList}>
              {projects
                .filter((p) => p.id !== projectId)
                .map((project) => (
                  <TouchableOpacity
                    key={project.id}
                    style={styles.projectOption}
                    onPress={async () => {
                      const { batchMovePhotos } = useAppStore.getState();
                      await batchMovePhotos(projectId, project.id);
                      setMoveModalVisible(false);
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    }}
                  >
                    <Text style={styles.projectOptionText}>{project.name}</Text>
                  </TouchableOpacity>
                ))}
            </View>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton, { marginTop: 16 }]}
              onPress={() => setMoveModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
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
  gridContainer: {
    padding: ITEM_SPACING,
  },
  row: {
    justifyContent: 'flex-start',
  },
  photoItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    margin: ITEM_SPACING / 2,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
  photoItemSelected: {
    opacity: 0.7,
  },
  photoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 4,
  },
  photoName: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '500',
  },
  selectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  checkmark: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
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
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  selectionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionCount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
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
  fabText: {
    fontSize: 28,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#2a2a2a',
    color: '#fff',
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
    backgroundColor: '#333',
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  createButton: {
    backgroundColor: '#2563eb',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  projectList: {
    maxHeight: 300,
  },
  projectOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  projectOptionText: {
    color: '#fff',
    fontSize: 16,
  },
});
