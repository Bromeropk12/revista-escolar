-- Script para verificar y configurar la base de datos
-- Ejecutar en Supabase SQL Editor

-- Verificar si las tablas existen
SELECT
    schemaname,
    tablename,
    tableowner
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Verificar si hay datos en las tablas principales
SELECT 'articulos' as tabla, COUNT(*) as registros FROM articulos
UNION ALL
SELECT 'usuarios' as tabla, COUNT(*) as registros FROM usuarios
UNION ALL
SELECT 'padres' as tabla, COUNT(*) as registros FROM padres
UNION ALL
SELECT 'estudiantes' as tabla, COUNT(*) as registros FROM estudiantes;

-- Si las tablas no existen, crearlas
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin' CHECK (role IN ('admin', 'editor')),
    nombre VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS padres (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    whatsapp VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS estudiantes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    grado VARCHAR(100) NOT NULL,
    padre_id UUID REFERENCES padres(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_articulos_seccion ON articulos(seccion);
CREATE INDEX IF NOT EXISTS idx_articulos_permiso_padre ON articulos(permiso_padre);
CREATE INDEX IF NOT EXISTS idx_articulos_fecha ON articulos(fecha DESC);

-- Insertar usuario admin por defecto (solo si no existe)
INSERT INTO usuarios (email, password, role, nombre)
VALUES ('admin@colegiosanfrancisco.edu', '$2b$10$JRGTJOA0aIycAte4XPNuI.j0XxmEKowZfoFE2Jy/R69Kp7PsxZnFO', 'admin', 'Administrador')
ON CONFLICT (email) DO NOTHING;

-- Crear bucket de storage si no existe
INSERT INTO storage.buckets (id, name, public)
VALUES ('revista-media', 'revista-media', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas RLS para storage
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Allow uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read" ON storage.objects;

CREATE POLICY "Public Access" ON storage.objects FOR ALL USING (bucket_id = 'revista-media');
CREATE POLICY "Allow uploads" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'revista-media');
CREATE POLICY "Allow public read" ON storage.objects FOR SELECT USING (bucket_id = 'revista-media');

-- Políticas RLS para tablas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE padres ENABLE ROW LEVEL SECURITY;
ALTER TABLE estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE articulos ENABLE ROW LEVEL SECURITY;

-- Políticas para service role (admin completo)
DROP POLICY IF EXISTS "Articles are manageable by service role" ON articulos;
DROP POLICY IF EXISTS "Parents are manageable by service role" ON padres;
DROP POLICY IF EXISTS "Students are manageable by service role" ON estudiantes;
DROP POLICY IF EXISTS "Users are manageable by service role" ON usuarios;

CREATE POLICY "Articles are manageable by service role" ON articulos FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Parents are manageable by service role" ON padres FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Students are manageable by service role" ON estudiantes FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Users are manageable by service role" ON usuarios FOR ALL USING (auth.role() = 'service_role');

-- Verificación final
SELECT 'Configuración completada exitosamente' as status;