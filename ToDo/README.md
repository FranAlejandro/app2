# 📝 React Native TODO App

Una aplicación de gestión de tareas profesional y moderna construida con **React Native** y **Expo**, diseñada para ofrecer una experiencia de usuario fluida y robusta.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-1B1F23?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)

## ✨ Características Principales

### 🔐 Autenticación y Seguridad
- **Registro e Inicio de Sesión**: Sistema completo de autenticación.
- **Persistencia de Sesión**: Mantiene al usuario logueado.
- **Datos Privados**: Las tareas son únicas para cada usuario.

### 📋 Gestión de Tareas (CRUD)
- **Crear Tareas**: Con título, descripción, foto y ubicación.
- **Editar Tareas**: Modifica cualquier detalle, incluyendo reemplazar la foto.
- **Eliminar Tareas**: Con confirmación de seguridad para evitar accidentes.
- **Marcar como Completada**: Visualización clara de estado.

### 📸 Multimedia y Ubicación
- **Cámara Integrada**: Toma fotos directamente desde la app.
- **Galería**: Selecciona imágenes existentes.
- **Geolocalización**: Adjunta coordenadas GPS automáticas a tus tareas.
- **Visualización**:
  - Miniaturas en la lista.
  - **Vista Detallada**: Modal de pantalla completa con zoom de imagen y detalles.

### 💾 Persistencia y Rendimiento
- **AsyncStorage**: Los datos persisten aunque cierres la app.
- **FileSystem**: Las fotos se guardan localmente de manera eficiente.
- **Fallback Seguro**: Sistema inteligente que evita fallos si el almacenamiento no está disponible.

## 🛠️ Tecnologías Utilizadas

- **Core**: React Native, Expo SDK 54
- **Lenguaje**: TypeScript (Strict Mode)
- **Navegación**: Expo Router (File-based routing)
- **Estilos**: StyleSheet (Diseño responsive y limpio)
- **Iconos**: Ionicons (@expo/vector-icons)
- **Módulos Nativos**:
  - `expo-camera` & `expo-image-picker`
  - `expo-location`
  - `expo-file-system` (Nueva API)

## 🚀 Instalación y Uso

1. **Clonar el repositorio**
   ```bash
   git clone <tu-repo-url>
   cd todo-app
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Iniciar el proyecto**
   ```bash
   npx expo start
   ```
   *Para limpiar caché si es necesario:* `npx expo start -c`

4. **Ejecutar en dispositivo**
   - Escanea el código QR con la app **Expo Go** (Android/iOS).
   - O presiona `a` para Android Emulator / `i` para iOS Simulator.

## 📂 Estructura del Proyecto

```
/app
  ├── (tabs)          # Pantallas principales (Lista, Perfil)
  ├── _layout.tsx     # Configuración de navegación raíz
  ├── index.tsx       # Pantalla de Login
  └── register.tsx    # Pantalla de Registro
/context
  ├── AuthContext.tsx # Lógica de autenticación
  └── TodoContext.tsx # Lógica de tareas y almacenamiento
/components           # Componentes reutilizables
/assets               # Imágenes y fuentes
```

## 📱 Capturas de Pantalla

| Lista de Tareas | Crear Tarea | Detalle de Tarea |
|:---:|:---:|:---:|
| *[Espacio para captura]* | *[Espacio para captura]* | *[Espacio para captura]* |

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor, abre un issue o un pull request para sugerencias o mejoras.

---
Desarrollado con ❤️ usando Expo y React Native.
