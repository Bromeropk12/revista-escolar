# Archivos Multimedia para el Carrusel Hero

## 📁 Ubicación: `public/hero/`

Esta carpeta contiene las imágenes y videos que se muestran en el carrusel principal de la página de inicio.

## 📸 Imágenes Requeridas

Coloca las siguientes imágenes en esta carpeta:

### `hero1.jpg`
- **Descripción**: Instalaciones modernas del colegio
- **Recomendaciones**:
  - Resolución: 1920x1080px (mínimo)
  - Formato: JPG o PNG
  - Contenido: Fotos de aulas, laboratorios, biblioteca, áreas comunes

### `hero2.jpg`
- **Descripción**: Estudiantes en actividades académicas
- **Recomendaciones**:
  - Resolución: 1920x1080px (mínimo)
  - Formato: JPG o PNG
  - Contenido: Fotos de estudiantes trabajando, presentando proyectos, en clases

### `hero3.jpg`
- **Descripción**: Eventos culturales y artísticos
- **Recomendaciones**:
  - Resolución: 1920x1080px (mínimo)
  - Formato: JPG o PNG
  - Contenido: Fotos de presentaciones artísticas, eventos culturales, actividades extracurriculares

## 🎥 Video Opcional

### `hero-video.mp4`
- **Descripción**: Video institucional del colegio
- **Recomendaciones**:
  - Duración: 15-30 segundos
  - Resolución: 1920x1080px
  - Formato: MP4
  - Contenido: Recorrido por el colegio, testimonios de estudiantes, actividades destacadas

## 📋 Instrucciones de Uso

1. **Coloca los archivos** en la carpeta `public/hero/` con los nombres exactos indicados
2. **Asegúrate** de que las imágenes sean de alta calidad y resolución
3. **Optimiza** el tamaño de los archivos para web (usa herramientas como TinyPNG)
4. **Si no tienes video**, el carrusel funcionará solo con las 3 imágenes

## 🔄 Actualización del Carrusel

Para cambiar el contenido del carrusel, modifica el array `items` en el componente `HeroCarousel` en `src/components/HeroCarousel.tsx`.

Cada item tiene:
- `type`: 'image' o 'video'
- `src`: ruta del archivo (ej: '/hero/hero1.jpg')
- `alt`: texto alternativo para accesibilidad
- `title`: título que se muestra sobre la imagen
- `description`: descripción del slide

## ⚡ Optimización

- Las imágenes se cargan con `priority` en Next.js para mejor rendimiento
- El video tiene `autoPlay`, `muted` y `loop` activados
- Incluye `playsInline` para compatibilidad móvil