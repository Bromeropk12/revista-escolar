# Revista Académica Digital - Colegio San Francisco IED

Sistema de revista escolar digital para visibilizar logros estudiantiles del Programa Talentos.

## Tecnologías Utilizadas

- **Frontend:** Next.js 15 con TypeScript
- **Estilización:** Tailwind CSS
- **Base de Datos:** Supabase (PostgreSQL)
- **Almacenamiento Multimedia:** Supabase Storage
- **Autenticación:** NextAuth.js
- **Envío de Emails:** Nodemailer (SMTP)
- **Sistema de Permisos:** Automatizado con notificaciones por email
- **Generación PDF:** Puppeteer
- **Despliegue:** Vercel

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

#### Esquema principal
Ejecutar el archivo `database-schema.sql` en el SQL Editor de Supabase:

1. Ir al dashboard de Supabase
2. Seleccionar el proyecto
3. Ir a "SQL Editor"
4. Copiar y pegar el contenido del archivo `database-schema.sql`
5. Ejecutar la consulta

Esto creará todas las tablas necesarias, índices, políticas RLS y un usuario administrador por defecto.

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
- **Sistema de permisos automatizados con notificaciones**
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
Ejecutar `database_permissions_migration.sql` en Supabase para crear:
- `articulos_estudiantes`: Relaciona artículos con estudiantes
- `permisos_padres`: Registra solicitudes y respuestas de permisos

## Estructura del Proyecto

```
revista-escolar/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── articulos/
│   │   │   ├── dashboard/
│   │   │   ├── login/
│   │   │   └── padres/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   └── generate-pdf/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── providers.tsx
│   ├── lib/
│   │   ├── email.ts
│   │   ├── firebase.ts
│   │   ├── supabase.ts
│   │   ├── upload.ts
│   │   └── whatsapp.ts
│   └── types/
│       └── next-auth.d.ts
├── .env.local
├── package.json
└── README.md
```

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

## Notas Importantes

- Asegurarse de configurar correctamente las variables de entorno
- **Sistema de Permisos**: Los artículos marcados como "requiere permiso" no se publicarán hasta obtener aprobación de todos los padres
- **Notificaciones**: Configurar SMTP para envío automático de emails
- **Base de Datos**: Ejecutar `script_completo_postgres.sql` para crear todas las tablas
- **Pruebas**: Usar "Probar Notificaciones" en el panel admin para verificar configuración SMTP
- La generación de PDF incluye todos los artículos publicados (con permisos aprobados)
- **Rendimiento**: El proyecto está optimizado para el plan gratuito de Vercel (2048 MB límite)

## Soporte

Para soporte técnico, contactar al equipo de desarrollo brianndev05@gmail.com
