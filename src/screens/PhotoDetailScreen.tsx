import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Pressable,
  ScrollView,
  Share as RNShare,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, Photo } from '../types';
import { useAppStore } from '../store/appStore';
import * as Sharing from 'expo-sharing';
import * as Haptics from 'expo-haptics';

type PhotoDetailScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'PhotoDetail'
>;
type PhotoDetailScreenRouteProp = RouteProp<RootStackParamList, 'PhotoDetail'>;

interface Props {
  navigation: PhotoDetailScreenNavigationProp;
  route: PhotoDetailScreenRouteProp;
}

export default function PhotoDetailScreen({ navigation, route }: Props) {
  const { photoId, folderId } = route.params;
  const { currentFolderContents, deletePhoto, renamePhoto } = useAppStore();

  const [photo, setPhoto] = useState<Photo | null>(null);
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [moveModalVisible, setMoveModalVisible] = useState(false);
  const [newPhotoName, setNewPhotoName] = useState('');

  useEffect(() => {
    const foundPhoto = currentFolderContents.photos.find((p) => p.id === photoId);
    if (foundPhoto) {
      setPhoto(foundPhoto);
      setNewPhotoName(foundPhoto.name);
    }
  }, [currentFolderContents, photoId]);

  if (!photo) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Photo not found</Text>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert('Delete Photo', 'Are you sure you want to delete this photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePhoto(photoId);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          navigation.goBack();
        },
      },
    ]);
  };

  const handleRename = async () => {
    if (!newPhotoName.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }

    await renamePhoto(photoId, newPhotoName.trim());
    setRenameModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleShare = async () => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(photo.uri, {
          dialogTitle: `Share ${photo.name}`,
        });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Error sharing photo:', error);
      Alert.alert('Error', 'Failed to share photo');
    }
  };

  const handleMove = async (targetFolderId: string | null) => {
    const { movePhoto } = useAppStore.getState();
    await movePhoto(photoId, targetFolderId);
    setMoveModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.goBack();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <Image source={{ uri: photo.uri }} style={styles.image} resizeMode="contain" />

        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{photo.name}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Date Taken:</Text>
            <Text style={styles.value}>{formatDate(photo.capturedAt)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>File Size:</Text>
            <Text style={styles.value}>{formatFileSize(photo.fileSize)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Filename:</Text>
            <Text style={styles.value} numberOfLines={1}>
              {photo.filename}
            </Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setRenameModalVisible(true);
            }}
          >
            <Text style={styles.actionButtonText}>✏️ Rename</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setMoveModalVisible(true);
            }}
          >
            <Text style={styles.actionButtonText}>📁 Move</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              handleShare();
            }}
          >
            <Text style={styles.actionButtonText}>📤 Share</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.deleteActionButton]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              handleDelete();
            }}
          >
            <Text style={[styles.actionButtonText, styles.deleteActionButtonText]}>
              🗑️ Delete
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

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
              value={newPhotoName}
              onChangeText={setNewPhotoName}
              autoFocus
              onSubmitEditing={handleRename}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setRenameModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleRename}
              >
                <Text style={styles.saveButtonText}>Save</Text>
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
            <Text style={styles.noProjectsText}>
              Move functionality coming soon
            </Text>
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
  image: {
    width: '100%',
    height: 400,
    backgroundColor: '#1a1a1a',
  },
  errorText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
  infoContainer: {
    padding: 20,
    backgroundColor: '#1a1a1a',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  label: {
    color: '#999',
    fontSize: 14,
    width: 100,
    fontWeight: '500',
  },
  value: {
    color: '#fff',
    fontSize: 14,
    flex: 1,
  },
  actionsContainer: {
    padding: 20,
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#2a2a2a',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteActionButton: {
    backgroundColor: '#dc2626',
  },
  deleteActionButtonText: {
    color: '#fff',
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
    maxHeight: '70%',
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
  saveButton: {
    backgroundColor: '#2563eb',
  },
  saveButtonText: {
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
    marginBottom: 4,
  },
  projectOptionCount: {
    color: '#999',
    fontSize: 14,
  },
  noProjectsText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    padding: 20,
  },
});
