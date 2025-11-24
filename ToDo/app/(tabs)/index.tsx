import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTodo, Task } from '@/context/TodoContext';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
} from 'react-native';

export default function HomeScreen() {
  const { tasks, addTask, deleteTask, editTask, toggleComplete } = useTodo();
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | undefined>(undefined);
  const [cameraType, setCameraType] = useState<ImagePicker.CameraType>(ImagePicker.CameraType.back);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);

  const handleAddTask = () => {
    if (title.trim()) {
      if (editingTask) {
        editTask(editingTask, { title: title.trim(), description: description.trim(), photoUri });
        setEditingTask(null);
      } else {
        addTask({ title: title.trim(), description: description.trim(), photoUri, location });
      }
      setPhotoUri(undefined);
      setLocation(undefined);
      setTitle('');
      setDescription('');
      setShowForm(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permisos', 'Se requieren permisos para acceder a las fotos');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (e) {
      console.warn('Image pick error', e);
    }
  };

  const takePhotoWithCoords = async () => {
    try {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      if (cameraStatus !== 'granted') {
        Alert.alert('Permisos', 'Se requieren permisos para usar la cámara');
        return;
      }

      const photo = await ImagePicker.launchCameraAsync({ quality: 0.7, cameraType });
      if (photo.canceled || !photo.assets || photo.assets.length === 0) return;
      const uri = photo.assets[0].uri;

      // Try to get location after taking the photo
      try {
        const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
        if (locStatus === 'granted') {
          const pos = await Location.getCurrentPositionAsync({});
          setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        } else {
          Alert.alert('Permisos', 'Se requieren permisos de ubicación para adjuntar coordenadas');
        }
      } catch (e) {
        console.warn('Location after photo error', e);
      }

      setPhotoUri(uri);
    } catch (e) {
      console.warn('Camera error', e);
    }
  };

  const takeLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permisos', 'Se requieren permisos de ubicación');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    } catch (e) {
      console.warn('Location error', e);
    }
  };

  const handleEditClick = (task: { id: string; title: string; description?: string; photoUri?: string }) => {
    setTitle(task.title);
    setDescription(task.description || '');
    setPhotoUri(task.photoUri);
    setEditingTask(task.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setTitle('');
    setDescription('');
    setPhotoUri(undefined);
    setLocation(undefined);
    setEditingTask(null);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Lista de Tareas
        </ThemedText>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {showForm && (
            <View style={styles.formContainer}>
              <TextInput
                style={[styles.input, { color: '#000' }]}
                placeholder="Título de la tarea"
                placeholderTextColor="#999"
                value={title}
                onChangeText={setTitle}
              />
              <TextInput
                style={[styles.input, styles.textArea, { color: '#000' }]}
                placeholder="Descripción de la tarea"
                placeholderTextColor="#999"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
              />
              <View style={styles.mediaButtonsContainer}>
                {/* Botón Principal de Cámara */}
                <TouchableOpacity style={styles.cameraMainButton} onPress={takePhotoWithCoords}>
                  <Ionicons name="camera" size={24} color="#fff" />
                  <Text style={styles.cameraMainButtonText}>Tomar Foto + Ubicación</Text>
                </TouchableOpacity>

                {/* Botones Secundarios */}
                <View style={styles.secondaryButtonsRow}>
                  <TouchableOpacity style={styles.iconButton} onPress={pickImage}>
                    <Ionicons name="images" size={20} color="#007AFF" />
                    <Text style={styles.iconButtonText}>Galería</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.iconButton} onPress={takeLocation}>
                    <Ionicons name="location" size={20} color={location ? "#16a34a" : "#007AFF"} />
                    <Text style={[styles.iconButtonText, location && { color: "#16a34a" }]}>
                      {location ? 'Ubicada' : 'Ubicación'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => setCameraType((prev) => (prev === ImagePicker.CameraType.back ? ImagePicker.CameraType.front : ImagePicker.CameraType.back))}
                  >
                    <Ionicons name="camera-reverse" size={20} color="#007AFF" />
                    <Text style={styles.iconButtonText}>Girar</Text>
                  </TouchableOpacity>
                </View>
              </View>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={{ width: '100%', height: 180, borderRadius: 8, marginBottom: 12 }} />
              ) : null}
              {location ? (
                <Text style={{ marginBottom: 12, color: '#333' }}>Ubicación: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</Text>
              ) : null}



              <View style={styles.formButtons}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={handleCancel}
                >
                  <ThemedText style={styles.cancelButtonText}>Cancelar</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleAddTask}>
                  <ThemedText style={styles.buttonText}>
                    {editingTask ? 'Actualizar' : 'Guardar'}
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {tasks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="checkbox-outline" size={80} color="#ccc" />
              <ThemedText style={styles.emptyText}>No hay tareas pendientes</ThemedText>
              <ThemedText style={styles.emptySubtext}>
                Toca el botón + para agregar una nueva tarea
              </ThemedText>
            </View>
          ) : (
            <View style={styles.taskList}>
              {tasks.map((task) => (
                <View key={task.id} style={styles.taskItem}>
                  {/* Miniatura de foto o placeholder */}
                  <TouchableOpacity
                    style={styles.taskImageContainer}
                    onPress={() => task.photoUri && setViewingTask(task)}
                    disabled={!task.photoUri}
                  >
                    {task.photoUri ? (
                      <Image
                        source={{ uri: task.photoUri }}
                        style={styles.taskImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.taskImagePlaceholder}>
                        <Ionicons name="image-outline" size={32} color="#ccc" />
                      </View>
                    )}
                  </TouchableOpacity>

                  <View style={styles.taskContent}>
                    <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                      {task.title}
                    </Text>
                    {task.description ? (
                      <Text style={styles.taskDescription} numberOfLines={2}>{task.description}</Text>
                    ) : null}
                    {task.location ? (
                      <View style={styles.locationContainer}>
                        <Ionicons name="location-outline" size={12} color="#666" />
                        <Text style={styles.locationText}>
                          {task.location.latitude.toFixed(4)}, {task.location.longitude.toFixed(4)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity style={styles.editButton} onPress={() => handleEditClick(task)}>
                      <Ionicons name="pencil" size={24} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.editButton} onPress={() => toggleComplete(task.id)}>
                      <Ionicons name={task.completed ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={task.completed ? '#16a34a' : '#999'} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.deleteButton} onPress={() => {
                      Alert.alert(
                        'Eliminar Tarea',
                        '¿Estás seguro que deseas eliminar esta tarea?',
                        [
                          { text: 'Cancelar', style: 'cancel' },
                          { text: 'Eliminar', style: 'destructive', onPress: async () => { await deleteTask(task.id); } }
                        ]
                      );
                    }}>
                      <Ionicons name="trash-outline" size={24} color="#ff4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {!showForm && (
          <TouchableOpacity
            style={styles.fab}
            onPress={() => setShowForm(true)}
          >
            <Ionicons name="add" size={32} color="#fff" />
          </TouchableOpacity>
        )}
      </KeyboardAvoidingView>

      <Modal
        visible={!!viewingTask}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setViewingTask(null)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => setViewingTask(null)}
          >
            <Ionicons name="close-circle" size={40} color="#fff" />
          </TouchableOpacity>

          {viewingTask && (
            <View style={styles.modalContent}>
              <Image
                source={{ uri: viewingTask.photoUri }}
                style={styles.fullImage}
                resizeMode="contain"
              />
              <View style={styles.modalTextContainer}>
                <Text style={styles.modalTitle}>{viewingTask.title}</Text>
                {viewingTask.description ? (
                  <ScrollView style={{ maxHeight: 100 }}>
                    <Text style={styles.modalDescription}>{viewingTask.description}</Text>
                  </ScrollView>
                ) : null}
              </View>
            </View>
          )}
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#007AFF',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#e0e0e0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  photoButton: {
    flex: 1,
    backgroundColor: '#10b981',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
    opacity: 0.6,
  },
  taskList: {
    gap: 12,
  },
  taskItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  taskContent: {
    flex: 1,
    marginRight: 12,
  },
  taskImageContainer: {
    marginRight: 12,
  },
  taskImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  taskImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
    color: '#1a1a1a',
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
    color: '#999',
  },
  taskDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333333',
    marginTop: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 4,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '70%',
  },
  modalTextContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 20,
    borderRadius: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000',
  },
  modalDescription: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  modalCloseButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
  },
  mediaButtonsContainer: {
    marginBottom: 16,
    gap: 12,
  },
  cameraMainButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  cameraMainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 6,
  },
  iconButtonText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
});
