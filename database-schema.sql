-- Esquema de base de datos para Revista Académica Digital
-- Colegio San Francisco IED - Programa Talentos

-- Tabla de usuarios (administradores y usuarios registrados)
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'editor', 'user')),
    nombre VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de padres/tutores
CREATE TABLE IF NOT EXISTS padres (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    whatsapp VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de estudiantes
CREATE TABLE IF NOT EXISTS estudiantes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    grado VARCHAR(100) NOT NULL,
    padre_id UUID REFERENCES padres(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de artículos
CREATE TABLE IF NOT EXISTS articulos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    titulo VARCHAR(500) NOT NULL,
    contenido TEXT NOT NULL,
    seccion VARCHAR(100) NOT NULL CHECK (seccion IN ('portafolios', 'experiencias', 'reflexiones', 'creditos')),
    multimedia TEXT[] DEFAULT '{}',
    autor VARCHAR(255) NOT NULL,
    fecha DATE DEFAULT CURRENT_DATE,
    permiso_padre BOOLEAN DEFAULT FALSE,
    estudiante_id UUID REFERENCES estudiantes(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de permisos para artículos que requieren aprobación
CREATE TABLE IF NOT EXISTS permisos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    articulo_id UUID REFERENCES articulos(id) ON DELETE CASCADE,
    padre_id UUID REFERENCES padres(id) ON DELETE CASCADE,
    aprobado BOOLEAN DEFAULT FALSE,
    fecha_envio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    fecha_aprobacion TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(articulo_id, padre_id)
);

-- Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_articulos_seccion ON articulos(seccion);
CREATE INDEX IF NOT EXISTS idx_articulos_permiso_padre ON articulos(permiso_padre);
CREATE INDEX IF NOT EXISTS idx_articulos_fecha ON articulos(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_permisos_aprobado ON permisos(aprobado);
CREATE INDEX IF NOT EXISTS idx_estudiantes_padre_id ON estudiantes(padre_id);

-- Políticas RLS (Row Level Security) para Supabase
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE padres ENABLE ROW LEVEL SECURITY;
ALTER TABLE estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE articulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE permisos ENABLE ROW LEVEL SECURITY;

-- Políticas para usuarios (lectura para autenticación, escritura para registro y gestión)
CREATE POLICY "Users are viewable for auth" ON usuarios FOR SELECT USING (true);
CREATE POLICY "Users can register via service role" ON usuarios FOR INSERT WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Users can update themselves" ON usuarios FOR UPDATE USING (auth.role() = 'service_role' OR auth.role() = 'admin');

-- Políticas para artículos (lectura pública, escritura solo admins)
CREATE POLICY "Articles are viewable by everyone" ON articulos FOR SELECT USING (true);
CREATE POLICY "Articles are insertable by admins" ON articulos FOR INSERT WITH CHECK (auth.role() = 'admin');
CREATE POLICY "Articles are updatable by admins" ON articulos FOR UPDATE USING (auth.role() = 'admin');
CREATE POLICY "Articles are deletable by admins" ON articulos FOR DELETE USING (auth.role() = 'admin');

-- Políticas para padres y estudiantes (solo admins)
CREATE POLICY "Parents are manageable by admins" ON padres FOR ALL USING (auth.role() = 'admin');
CREATE POLICY "Students are manageable by admins" ON estudiantes FOR ALL USING (auth.role() = 'admin');
CREATE POLICY "Permissions are manageable by admins" ON permisos FOR ALL USING (auth.role() = 'admin');

-- Insertar usuario administrador por defecto
INSERT INTO usuarios (email, password, role, nombre) VALUES
('admin@colegiosanfrancisco.edu', '$2b$10$JRGTJOA0aIycAte4XPNuI.j0XxmEKowZfoFE2Jy/R69Kp7PsxZnFO', 'admin', 'Administrador')
ON CONFLICT (email) DO NOTHING;


ALTER TABLE estudiantes
ADD CONSTRAINT estudiantes_unique UNIQUE (nombre, padre_id);
