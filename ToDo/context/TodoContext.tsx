import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import { Directory, File } from 'expo-file-system';
import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

export interface LocationData {
  latitude: number;
  longitude: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  photoUri?: string;
  location?: LocationData;
  completed: boolean;
  createdAt: number;
  userEmail: string;
}

interface TodoContextType {
  tasks: Task[];
  addTask: (data: { title: string; description?: string; photoUri?: string; location?: LocationData }) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  editTask: (id: string, fields: Partial<Pick<Task, 'title' | 'description' | 'location' | 'photoUri'>>) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);

const TASKS_KEY_PREFIX = '@tasks:';

// @ts-ignore - documentDirectory exists at runtime but may not be in type definitions
const rootDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
if (!rootDir) {
  console.warn('No writable directory available (documentDirectory and cacheDirectory are null)');
} else {
  console.log('Using photo directory root:', rootDir);
}

const TASKS_PHOTO_DIR = rootDir ? rootDir + 'task_photos/' : null;

async function ensurePhotoDir() {
  try {
    if (!TASKS_PHOTO_DIR) {
      return;
    }
    const dir = new Directory(TASKS_PHOTO_DIR);
    if (!dir.exists) {
      await dir.create();
    }
  } catch (e) {
    console.warn('Could not ensure photo dir', e);
  }
}

export const TodoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { email } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);

  const storageKey = useMemo(() => (email ? TASKS_KEY_PREFIX + email : null), [email]);

  useEffect(() => {
    (async () => {
      await ensurePhotoDir();
    })();
  }, []);

  useEffect(() => {
    // load tasks for current user
    if (!storageKey) {
      setTasks([]);
      return;
    }
    (async () => {
      try {
        const json = await AsyncStorage.getItem(storageKey);
        const parsed: Task[] = json ? JSON.parse(json) : [];
        setTasks(parsed);
      } catch (e) {
        console.error('Error loading tasks', e);
      }
    })();
  }, [storageKey]);

  const persist = useCallback(async (nextTasks: Task[]) => {
    if (!storageKey) return;
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(nextTasks));
    } catch (e) {
      console.error('Error saving tasks', e);
    }
  }, [storageKey]);

  const addTask = useCallback(async (data: { title: string; description?: string; photoUri?: string; location?: LocationData }) => {
    if (!email) return;
    const id = Date.now().toString();
    let savedPhotoUri: string | undefined = undefined;

    if (data.photoUri) {
      try {
        if (TASKS_PHOTO_DIR) {
          await ensurePhotoDir();
          const ext = data.photoUri.split('.').pop() || 'jpg';
          const destPath = TASKS_PHOTO_DIR + `${id}.${ext}`;
          const sourceFile = new File(data.photoUri);
          const destFile = new File(destPath);
          await sourceFile.copy(destFile);
          savedPhotoUri = destFile.uri;
        } else {
          // Fallback: Use original URI if no writable directory
          console.warn('Using original photo URI (no writable dir)');
          savedPhotoUri = data.photoUri;
        }
      } catch (e) {
        console.warn('Error saving photo for task', e);
        // Fallback on error
        savedPhotoUri = data.photoUri;
      }
    }

    const newTask: Task = {
      id,
      title: data.title,
      description: data.description,
      photoUri: savedPhotoUri,
      location: data.location,
      completed: false,
      createdAt: Date.now(),
      userEmail: email,
    };
    const next = [...tasks, newTask];
    setTasks(next);
    await persist(next);
  }, [email, tasks, persist]);

  const deleteTask = useCallback(async (id: string) => {
    const toDelete = tasks.find((t) => t.id === id);
    if (toDelete?.photoUri) {
      try {
        const file = new File(toDelete.photoUri);
        if (file.exists) {
          await file.delete();
        }
      } catch (e) {
        console.warn('Error deleting photo file', e);
      }
    }
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    await persist(next);
  }, [tasks, persist]);

  const editTask = useCallback(async (id: string, fields: Partial<Pick<Task, 'title' | 'description' | 'location' | 'photoUri'>>) => {
    let savedPhotoUri = fields.photoUri;

    // Si hay una nueva foto y es diferente a la actual (y no es ya una ruta guardada), intentamos guardarla
    if (fields.photoUri && !fields.photoUri.includes('task_photos')) {
      try {
        if (TASKS_PHOTO_DIR) {
          await ensurePhotoDir();
          const ext = fields.photoUri.split('.').pop() || 'jpg';
          const destPath = TASKS_PHOTO_DIR + `${id}_${Date.now()}.${ext}`;
          const sourceFile = new File(fields.photoUri);
          const destFile = new File(destPath);
          await sourceFile.copy(destFile);
          savedPhotoUri = destFile.uri;
        } else {
          console.warn('Using original photo URI for edit (no writable dir)');
        }
      } catch (e) {
        console.warn('Error saving edited photo', e);
      }
    }

    const next = tasks.map((t) => (t.id === id ? { ...t, ...fields, photoUri: savedPhotoUri } : t));
    setTasks(next);
    await persist(next);
  }, [tasks, persist]);

  const toggleComplete = useCallback(async (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    setTasks(next);
    await persist(next);
  }, [tasks, persist]);

  const reload = useCallback(async () => {
    if (!storageKey) return;
    try {
      const json = await AsyncStorage.getItem(storageKey);
      const parsed: Task[] = json ? JSON.parse(json) : [];
      setTasks(parsed);
    } catch (e) {
      console.error('Error reloading tasks', e);
    }
  }, [storageKey]);

  const value = useMemo(() => ({ tasks, addTask, deleteTask, editTask, toggleComplete, reload }), [tasks, addTask, deleteTask, editTask, toggleComplete, reload]);

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};

export const useTodo = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodo must be used within a TodoProvider');
  }
  return context;
};
