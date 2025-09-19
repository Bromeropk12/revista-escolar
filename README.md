# Revista Académica Digital - Colegio San Francisco IED

Sistema de revista escolar digital para visibilizar logros estudiantiles del Programa Talentos.

## Tecnologías Utilizadas

- **Frontend:** Next.js 15 con TypeScript
- **Estilización:** Tailwind CSS
- **Base de Datos:** Supabase (PostgreSQL)
- **Almacenamiento Multimedia:** Firebase Storage
- **Autenticación:** NextAuth.js
- **Envío de Emails:** EmailJS
- **Mensajes WhatsApp:** whatsapp-web.js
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

# EmailJS
NEXT_PUBLIC_EMAILJS_SERVICE_ID=tu_emailjs_service_id
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=tu_emailjs_template_id
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=tu_emailjs_public_key
```

### 4. Configurar Base de Datos

Crear las siguientes tablas en Supabase:

#### Tabla: usuarios
```sql
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin'
);
```

#### Tabla: estudiantes
```sql
CREATE TABLE estudiantes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  grado VARCHAR(100),
  padre_id INTEGER REFERENCES padres(id)
);
```

#### Tabla: padres
```sql
CREATE TABLE padres (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  whatsapp VARCHAR(20)
);
```

#### Tabla: articulos
```sql
CREATE TABLE articulos (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  contenido TEXT,
  seccion VARCHAR(100),
  multimedia TEXT[],
  autor VARCHAR(255),
  fecha TIMESTAMP DEFAULT NOW(),
  permiso_padre BOOLEAN DEFAULT FALSE
);
```

#### Tabla: permisos
```sql
CREATE TABLE permisos (
  id SERIAL PRIMARY KEY,
  articulo_id INTEGER REFERENCES articulos(id),
  padre_id INTEGER REFERENCES padres(id),
  aprobado BOOLEAN DEFAULT FALSE,
  fecha_envio TIMESTAMP DEFAULT NOW()
);
```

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
- Sistema de permisos automatizados
- Generación de PDF profesional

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

## Notas Importantes

- Asegurarse de configurar correctamente las variables de entorno
- Para WhatsApp, se requiere configuración adicional del servidor
- El sistema de permisos requiere que los artículos marcados como "requiere permiso" no se publiquen hasta obtener aprobación
- La generación de PDF incluye todos los artículos publicados

## Soporte

Para soporte técnico, contactar al equipo de desarrollo.
