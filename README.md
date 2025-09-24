# Revista Académica Digital - Colegio San Francisco IED

Sistema de revista escolar digital para visibilizar logros estudiantiles del Programa Talentos.

## 🚀 **NUEVO: Sistema Completo de Perfil de Administrador**

### ✨ **Funcionalidades del Sistema de Perfil**

- **Sesión Persistente Global**: La sesión de admin se mantiene en todas las rutas
- **Header Inteligente**: Aparece automáticamente cuando un admin está logueado
- **Perfil Completo**: Edición de nombre, email, teléfono, fecha nacimiento, bio
- **Foto de Perfil**: Subida y gestión con Supabase Storage
- **Cambio de Contraseña**: Seguro con verificación de contraseña actual
- **Cerrar Sesión Global**: Disponible desde cualquier página
- **Responsive**: Funciona perfectamente en móvil y desktop

### 🎯 **Cómo Usar el Sistema de Perfil**

1. **Inicia sesión** como administrador
2. **Ve a cualquier página** - verás el header con tu avatar
3. **Click en el avatar** → Menú desplegable con opciones
4. **"Mi Perfil"** → Edita toda tu información personal
5. **Sube foto** → Cambia tu avatar de perfil
6. **Cambia contraseña** → Actualiza tu contraseña de forma segura

## Tecnologías Utilizadas

- **Frontend:** Next.js 15 con TypeScript y React 19
- **Estilización:** Tailwind CSS v4
- **Base de Datos:** Supabase (PostgreSQL)
- **Almacenamiento Multimedia:** Supabase Storage
- **Autenticación:** NextAuth.js v4
- **Envío de Emails:** Nodemailer (SMTP)
- **Sistema de Permisos:** Automatizado con notificaciones por email
- **Generación PDF:** Puppeteer
- **Animaciones:** Framer Motion
- **Despliegue:** Vercel
- **Gestión de Estado:** React Hooks personalizados

## Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd revista-escolar
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno

Crear archivo `.env.local` con las siguientes variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_supabase_service_role_key

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu_nextauth_secret

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=tu_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_firebase_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_firebase_app_id

# Email SMTP (reemplaza EmailJS)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu_email@gmail.com
SMTP_PASS=tu_app_password

# Configuración Base
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# ⚠️ IMPORTANTE PARA VERCEL ⚠️
# Para que los emails de permisos funcionen correctamente en producción:
# 1. Ve a https://vercel.com/dashboard
# 2. Selecciona tu proyecto "revista-escolar"
# 3. Ve a Settings → Environment Variables
# 4. Agrega: NEXT_PUBLIC_BASE_URL=https://revista-escolar.vercel.app
# 5. Agrega las demás variables necesarias (SMTP, Supabase, etc.)
```

### 4. Configurar Base de Datos

#### Esquema completo
Ejecutar el archivo `script_completo_postgres.sql` en el SQL Editor de Supabase:

1. Ir al dashboard de Supabase
2. Seleccionar el proyecto
3. Ir a "SQL Editor"
4. Copiar y pegar el contenido del archivo `script_completo_postgres.sql`
5. Ejecutar la consulta

Esto creará todas las tablas necesarias, índices, políticas RLS, triggers y datos de prueba:
- `usuarios`: Autenticación de administradores
- `padres`: Información de acudientes
- `estudiantes`: Datos de estudiantes
- `articulos`: Contenido de la revista
- `articulos_estudiantes`: Relaciones artículo-estudiante
- `permisos_padres`: Sistema de permisos
- `recordatorios_enviados`: Historial de recordatorios

#### Datos de prueba (opcional)
Para poblar la base de datos con datos de ejemplo, ejecutar `test-data.sql` de la misma manera.

#### Verificar usuario admin
Si tienes problemas para iniciar sesión, ejecuta:
```bash
npm run check-admin
```

Esto verificará y recreará el usuario admin si es necesario.

**Usuario administrador por defecto:**
- Email: `admin@colegiosanfrancisco.edu`
- Contraseña: `admin123`

**Solución de problemas de login:**
Si obtienes error 401 al iniciar sesión:
1. Asegúrate de haber ejecutado `database-schema.sql` en Supabase
2. Ejecuta `npm run check-admin` para verificar el usuario
3. Si el problema persiste, verifica que las variables de entorno estén configuradas correctamente

### 5. Ejecutar el proyecto
```bash
npm run dev
```

El proyecto estará disponible en `http://localhost:3000`

## Despliegue en Vercel

### 1. Subir código a GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <url-del-repositorio>
git push -u origin main
```

### 2. Conectar con Vercel
1. Ir a [vercel.com](https://vercel.com)
2. Importar proyecto desde GitHub
3. Configurar variables de entorno en Vercel
4. Desplegar

## Funcionalidades

### Área Pública
- Visualización de artículos por secciones
- Filtro por categorías
- Diseño responsivo

### Área Administrativa
- Autenticación de administradores
- Gestión de artículos (crear, editar, eliminar)
- Carga de multimedia (imágenes y videos)
- Gestión de estudiantes y padres
- **Sistema de Perfil de Administrador Completo**
- **Sesión persistente en todas las rutas**
- **Header inteligente con opciones de perfil**
- **Edición de información de estudiantes con datos precargados**
- **Sistema de permisos automatizados con notificaciones**
- **Historial completo de recordatorios enviados**
- **Animaciones y mensajes flotantes para feedback de usuario**
- Generación de PDF profesional
- **Prueba de configuraciones de notificaciones**

### Sistema de Permisos de Padres

#### Funcionamiento
1. **Creación de Artículos**: Al crear/editar un artículo, marcar "Requiere permiso de padres"
2. **Selección de Estudiantes**: Elegir grado → curso → estudiantes específicos que aparecen en el artículo
3. **Notificaciones Automáticas**: Se envían emails a los padres automáticamente
4. **Gestión de Permisos**: Padres acceden a `/padres/permisos` para aprobar/rechazar
5. **Seguimiento**: Sistema registra todas las respuestas con timestamps

#### Configuración de Notificaciones

##### Email SMTP
Para Gmail, crear una "contraseña de aplicación":
1. Ir a [Google Account Settings](https://myaccount.google.com/security)
2. Activar verificación en 2 pasos
3. Generar contraseña de aplicación
4. Usar esa contraseña en `SMTP_PASS`

##### Probar Configuración
- Ir a Panel Admin → "Probar Notificaciones"
- Verificar estado de configuración SMTP
- Enviar emails de prueba

##### Probar Configuración
- Ir a Panel Admin → "Probar Notificaciones"
- Verificar estado de configuración
- Enviar mensajes de prueba

#### Base de Datos
Ejecutar `script_completo_postgres.sql` en Supabase para crear todas las tablas:
- `articulos_estudiantes`: Relaciona artículos con estudiantes
- `permisos_padres`: Registra solicitudes y respuestas de permisos
- `recordatorios_enviados`: Historial completo de recordatorios enviados

### Gestión Avanzada de Estudiantes y Padres

#### Edición de Información de Estudiantes
- **Acceso**: Panel Admin → "Gestión de Padres y Permisos"
- **Funcionalidad**: Botón "Editar" en cada estudiante para modificar información
- **Datos Precargados**: Formulario se llena automáticamente con información existente
- **Validaciones**: Control de unicidad de emails y formatos correctos
- **Feedback Visual**: Mensajes flotantes de éxito/error con animaciones

#### Historial de Recordatorios Enviados
- **Seguimiento Completo**: Registro automático de cada envío de recordatorio
- **Información Registrada**:
  - Fecha y hora exacta del envío
  - Tipo de recordatorio (inicial/recordatorio)
  - Estado de envío (exitoso/error)
  - Mensaje de error si aplica
- **Visualización**: Mostrado en "Permisos Pendientes" con indicador de último envío
- **Beneficios**: Evita envíos duplicados y permite seguimiento administrativo

#### Animaciones y Feedback de Usuario
- **Mensajes Flotantes**: Notificaciones en colores diferenciados (verde/amarillo/rojo)
- **Animaciones de Carga**: Spinners en botones durante operaciones
- **Estados Visuales**: Indicadores de carga, éxito y error
- **Auto-cierre**: Notificaciones desaparecen automáticamente después de 5 segundos
- **Cierre Manual**: Opción de cerrar notificaciones antes del tiempo límite

#### Funcionalidades de la Página de Padres
1. **Vista Jerárquica**: Grados → Cursos → Estudiantes
2. **Búsqueda por Filtros**: Seleccionar grado y curso para ver estudiantes específicos
3. **Edición en Línea**: Modificar información sin cambiar de página
4. **Gestión de Permisos**: Ver estado de todos los permisos pendientes
5. **Envío de Recordatorios**: Con animación y confirmación visual
6. **Historial de Comunicación**: Ver cuándo se envió el último recordatorio

## Estructura del Proyecto

```
revista-escolar/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── articulos/
│   │   │   ├── dashboard/
│   │   │   ├── login/
│   │   │   ├── padres/           # Gestión avanzada de estudiantes y padres
│   │   │   └── test-notificaciones/
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   ├── articulos/
│   │   │   │   ├── padres/       # API para gestión de estudiantes (GET, POST, PUT)
│   │   │   │   ├── send-email/   # API para envío de recordatorios con historial
│   │   │   │   └── upload/
│   │   │   ├── auth/
│   │   │   ├── generate-pdf/
│   │   │   └── padres/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── HeroCarousel.tsx
│   │   ├── providers.tsx
│   │   └── animations/
│   ├── lib/
│   │   ├── email.ts
│   │   ├── supabase.ts
│   │   └── upload.ts
│   └── types/
│       ├── articulos.ts
│       └── next-auth.d.ts
├── database/
│   ├── script_completo_postgres.sql    # Script completo con todas las tablas
│   └── recordatorios_migration.sql      # Migración específica para recordatorios
├── .env.local
├── package.json
├── README.md
└── vercel.json
```

## 🛠️ **Mejoras Globales Implementadas**

### Arquitectura Mejorada
- **Constantes Centralizadas**: `src/lib/constants.ts` con configuración global
- **Utilidades Comunes**: `src/lib/utils.ts` con funciones helper reutilizables
- **Manejo de Errores**: Hook personalizado `useErrorHandler` para gestión consistente
- **Configuración Optimizada**: Next.js configurado para mejor rendimiento

### Configuración de Imágenes
- **Remote Patterns**: Configurados para Supabase Storage y localhost
- **Formatos Optimizados**: WebP/AVIF preferidos automáticamente
- **Deprecated Warning Fixed**: Eliminada advertencia de `images.domains`

### Sistema de Autenticación
- **Sesión Persistente**: Mantiene estado en todas las rutas
- **Callbacks Optimizados**: Mejor manejo de tokens JWT
- **Campos de Perfil**: Incluye nombre, foto, teléfono, etc. en sesión

### Componentes Mejorados
- **AdminHeader Inteligente**: Detecta sesión automáticamente
- **Estados de Carga**: Mejor UX con indicadores visuales
- **Manejo de Errores**: Try/catch en todas las operaciones asíncronas
- **Responsive Design**: Funciona perfectamente en móvil y desktop

## Optimizaciones de Rendimiento

### Memoria y Recursos
- **Límite Vercel**: Configurado para usar máximo 2048 MB de memoria en funciones serverless
- **Generación PDF**: Optimizada con argumentos de Puppeteer para menor consumo de memoria
- **Imágenes**: Optimizadas automáticamente con Next.js Image component y lazy loading
- **Bundle**: Reducido eliminando dependencias no utilizadas

### Configuraciones de Build
- **Compresión**: Habilitada para reducir tamaño de respuestas
- **Imágenes**: Formatos WebP/AVIF preferidos
- **Headers de Seguridad**: Configurados para protección adicional
- **SessionProvider**: Optimizado para reducir re-renders

## Notas Importantes

- Asegurarse de configurar correctamente las variables de entorno
- **Sistema de Permisos**: Los artículos marcados como "requiere permiso" no se publicarán hasta obtener aprobación de todos los padres
- **Notificaciones**: Configurar SMTP para envío automático de emails
- **Base de Datos**: Ejecutar `script_completo_postgres.sql` para crear todas las tablas incluyendo `recordatorios_enviados`
- **Edición de Estudiantes**: En Panel Admin → Padres, usar el botón "Editar" para modificar información con datos precargados
- **Historial de Recordatorios**: Sistema registra automáticamente cada envío de recordatorio con fecha, hora y estado
- **Animaciones y Feedback**: Mensajes flotantes proporcionan feedback visual inmediato para todas las operaciones
- **Pruebas**: Usar "Probar Notificaciones" en el panel admin para verificar configuración SMTP
- La generación de PDF incluye todos los artículos publicados (con permisos aprobados)
- **Rendimiento**: El proyecto está optimizado para el plan gratuito de Vercel (2048 MB límite)

## Soporte

Para soporte técnico, contactar al equipo de desarrollo brianndev05@gmail.com
