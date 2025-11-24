import React, { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = {
  email: string;
  password: string;
};

type AuthContextValue = {
  email: string;
  isAuthenticated: boolean;
  isLoading: boolean;
  register: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const USERS_STORAGE_KEY = '@users';
const CURRENT_USER_KEY = '@currentUser';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Cargar usuario autenticado al iniciar
  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const currentUser = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (currentUser) {
        setEmail(currentUser);
      }
    } catch (error) {
      console.error('Error loading current user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getUsers = async (): Promise<User[]> => {
    try {
      const usersJson = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      return usersJson ? JSON.parse(usersJson) : [];
    } catch (error) {
      console.error('Error getting users:', error);
      return [];
    }
  };

  const saveUsers = async (users: User[]) => {
    try {
      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving users:', error);
    }
  };

  const register = useCallback(async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      if (!email || !password) {
        return { success: false, message: 'Por favor completa todos los campos' };
      }

      // Validar formato de email básico
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return { success: false, message: 'Por favor ingresa un email válido' };
      }

      // Validar contraseña mínima
      if (password.length < 4) {
        return { success: false, message: 'La contraseña debe tener al menos 4 caracteres' };
      }

      const users = await getUsers();

      // Verificar si el usuario ya existe
      const userExists = users.some(user => user.email.toLowerCase() === email.toLowerCase());
      if (userExists) {
        return { success: false, message: 'Este email ya está registrado' };
      }

      // Agregar nuevo usuario
      const newUser: User = { email: email.toLowerCase(), password };
      users.push(newUser);
      await saveUsers(users);

      return { success: true, message: 'Cuenta creada exitosamente' };
    } catch (error) {
      console.error('Error registering user:', error);
      return { success: false, message: 'Error al crear la cuenta. Intenta nuevamente.' };
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      if (!email || !password) {
        return { success: false, message: 'Por favor completa todos los campos' };
      }

      const users = await getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (!user) {
        return { success: false, message: 'Email o contraseña incorrectos' };
      }

      if (user.password !== password) {
        return { success: false, message: 'Email o contraseña incorrectos' };
      }

      // Guardar usuario actual y actualizar estado
      await AsyncStorage.setItem(CURRENT_USER_KEY, user.email);
      setEmail(user.email);

      return { success: true, message: 'Inicio de sesión exitoso' };
    } catch (error) {
      console.error('Error logging in:', error);
      return { success: false, message: 'Error al iniciar sesión. Intenta nuevamente.' };
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(CURRENT_USER_KEY);
      setEmail('');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  }, []);

  const value = useMemo(
    () => ({
      email,
      isAuthenticated: !!email,
      isLoading,
      register,
      login,
      logout,
    }),
    [email, isLoading, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}



