-- =====================================================
-- CONFIGURACIÓN DE BASE DE DATOS - REVISTA ESCOLAR
-- Script optimizado para deployment rápido
-- =====================================================

-- =====================================================
-- TABLAS PRINCIPALES
-- =====================================================

-- Tabla de padres
CREATE TABLE IF NOT EXISTS padres (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de estudiantes
CREATE TABLE IF NOT EXISTS estudiantes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    grado INTEGER NOT NULL CHECK (grado >= 1 AND grado <= 11),
    curso INTEGER NOT NULL,
    padre_id UUID NOT NULL REFERENCES padres(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(grado, curso, nombre)
);

-- Tabla de usuarios (para autenticación) - CON CAMPOS DE PERFIL
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    -- Campos de perfil para administradores
    foto_perfil TEXT,
    telefono VARCHAR(20),
    fecha_nacimiento DATE,
    bio TEXT,
    ultimo_acceso TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de artículos
CREATE TABLE IF NOT EXISTS articulos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    titulo VARCHAR(500) NOT NULL,
    contenido TEXT NOT NULL,
    autor VARCHAR(255) NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    seccion VARCHAR(50) CHECK (seccion IN ('portafolios', 'experiencias', 'reflexiones', 'creditos')),
    multimedia TEXT[],
    permiso_padre BOOLEAN NOT NULL DEFAULT false,
    orden INTEGER,
    canva_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de galería
CREATE TABLE IF NOT EXISTS galeria (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    url TEXT NOT NULL,
    titulo VARCHAR(255),
    descripcion TEXT,
    orden INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Relaciona artículos con estudiantes específicos
CREATE TABLE IF NOT EXISTS articulos_estudiantes (
    id SERIAL PRIMARY KEY,
    articulo_id UUID NOT NULL REFERENCES articulos(id) ON DELETE CASCADE,
    estudiante_id UUID NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(articulo_id, estudiante_id)
);

-- Sistema de permisos de padres
CREATE TABLE IF NOT EXISTS permisos_padres (
    id SERIAL PRIMARY KEY,
    articulo_id UUID NOT NULL REFERENCES articulos(id) ON DELETE CASCADE,
    estudiante_id UUID NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    padre_id UUID NOT NULL REFERENCES padres(id) ON DELETE CASCADE,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
    fecha_solicitud TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    fecha_respuesta TIMESTAMP WITH TIME ZONE,
    comentarios TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(articulo_id, estudiante_id, padre_id)
);

-- Historial de recordatorios enviados
CREATE TABLE IF NOT EXISTS recordatorios_enviados (
    id SERIAL PRIMARY KEY,
    permiso_id INTEGER NOT NULL REFERENCES permisos_padres(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL DEFAULT 'recordatorio' CHECK (tipo IN ('recordatorio', 'notificacion_inicial')),
    fecha_envio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    exito BOOLEAN NOT NULL DEFAULT true,
    error_mensaje TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ÍNDICES DE OPTIMIZACIÓN
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_padres_email ON padres(email);
CREATE INDEX IF NOT EXISTS idx_estudiantes_padre ON estudiantes(padre_id);
CREATE INDEX IF NOT EXISTS idx_estudiantes_grado_curso ON estudiantes(grado, curso);
CREATE INDEX IF NOT EXISTS idx_articulos_fecha ON articulos(fecha);
CREATE INDEX IF NOT EXISTS idx_articulos_permiso ON articulos(permiso_padre);
CREATE INDEX IF NOT EXISTS idx_articulos_estudiantes_articulo ON articulos_estudiantes(articulo_id);
CREATE INDEX IF NOT EXISTS idx_articulos_estudiantes_estudiante ON articulos_estudiantes(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_articulo ON permisos_padres(articulo_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_estudiante ON permisos_padres(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_padre ON permisos_padres(padre_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_estado ON permisos_padres(estado);
CREATE INDEX IF NOT EXISTS idx_recordatorios_permiso ON recordatorios_enviados(permiso_id);
CREATE INDEX IF NOT EXISTS idx_recordatorios_fecha ON recordatorios_enviados(fecha_envio);
CREATE INDEX IF NOT EXISTS idx_galeria_orden ON galeria(orden);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE padres ENABLE ROW LEVEL SECURITY;
ALTER TABLE estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE articulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE articulos_estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE permisos_padres ENABLE ROW LEVEL SECURITY;
ALTER TABLE recordatorios_enviados ENABLE ROW LEVEL SECURITY;
ALTER TABLE galeria ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad

-- Usuarios: acceso público para login, autenticado para todo lo demás
CREATE POLICY "anon_read_usuarios" ON usuarios FOR SELECT USING (auth.role() = 'anon');
CREATE POLICY "anon_insert_usuarios" ON usuarios FOR INSERT WITH CHECK (auth.role() = 'anon');
CREATE POLICY "auth_all_usuarios" ON usuarios FOR ALL USING (auth.role() = 'authenticated');

-- Padres: solo usuarios autenticados
CREATE POLICY "auth_all_padres" ON padres FOR ALL USING (auth.role() = 'authenticated');

-- Estudiantes: solo usuarios autenticados
CREATE POLICY "auth_all_estudiantes" ON estudiantes FOR ALL USING (auth.role() = 'authenticated');

-- Artículos: público para artículos sin permiso padre, autenticado para todo
CREATE POLICY "anon_read_articulos" ON articulos FOR SELECT USING (auth.role() = 'anon' AND permiso_padre = false);
CREATE POLICY "auth_all_articulos" ON articulos FOR ALL USING (auth.role() = 'authenticated');

-- Relaciones artículo-estudiante: solo autenticados
CREATE POLICY "auth_all_articulos_estudiantes" ON articulos_estudiantes FOR ALL USING (auth.role() = 'authenticated');

-- Permisos de padres: solo autenticados
CREATE POLICY "auth_all_permisos_padres" ON permisos_padres FOR ALL USING (auth.role() = 'authenticated');

-- Recordatorios: solo autenticados
CREATE POLICY "auth_all_recordatorios" ON recordatorios_enviados FOR ALL USING (auth.role() = 'authenticated');

-- Galería: público para lectura, autenticado para escritura
CREATE POLICY "anon_read_galeria" ON galeria FOR SELECT USING (auth.role() = 'anon');
CREATE POLICY "auth_all_galeria" ON galeria FOR ALL USING (auth.role() = 'authenticated');

-- =====================================================
-- FUNCIONES Y TRIGGERS
-- =====================================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para mantener updated_at actualizado
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_padres_updated_at BEFORE UPDATE ON padres FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_estudiantes_updated_at BEFORE UPDATE ON estudiantes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_articulos_updated_at BEFORE UPDATE ON articulos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_permisos_padres_updated_at BEFORE UPDATE ON permisos_padres FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



-- =====================================================
-- VERIFICACIÓN Y ESTADÍSTICAS
-- =====================================================

SELECT
    'Estadísticas de la base de datos' as info,
    (SELECT COUNT(*) FROM usuarios) as total_usuarios,
    (SELECT COUNT(*) FROM padres) as total_padres,
    (SELECT COUNT(*) FROM estudiantes) as total_estudiantes,
    (SELECT COUNT(*) FROM articulos) as total_articulos,
    (SELECT COUNT(*) FROM articulos WHERE permiso_padre = false) as articulos_publicos,
    (SELECT COUNT(*) FROM articulos_estudiantes) as total_articulos_estudiantes,
    (SELECT COUNT(*) FROM permisos_padres) as total_permisos,
    (SELECT COUNT(*) FROM recordatorios_enviados) as total_recordatorios,
    (SELECT COUNT(*) FROM galeria) as total_galeria;

SELECT
    'Artículos por sección' as info,
    seccion,
    COUNT(*) as cantidad,
    COUNT(CASE WHEN permiso_padre = false THEN 1 END) as publicos
FROM articulos
GROUP BY seccion;

SELECT
    'Permisos por estado' as info,
    estado,
    COUNT(*) as cantidad
FROM permisos_padres
GROUP BY estado;

SELECT '✅ BASE DE DATOS CONFIGURADA COMPLETAMENTE - Sistema de revista escolar listo para usar' as resultado_final;