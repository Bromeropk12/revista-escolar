-- =====================================================
-- SCRIPT COMPLETO PARA CONFIGURAR LA BASE DE DATOS
-- Sistema de Revista Escolar con Permisos de Padres
-- =====================================================

-- =====================================================
-- PASO 1: CREAR TABLAS BASE
-- =====================================================

-- Tabla de padres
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
    grado INTEGER NOT NULL CHECK (grado >= 1 AND grado <= 11),
    curso INTEGER NOT NULL,
    padre_id UUID NOT NULL REFERENCES padres(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(grado, curso, nombre)
);

-- Tabla de usuarios (para autenticación)
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PASO 2: MIGRACIÓN PARA SISTEMA DE PERMISOS
-- =====================================================

-- Relaciona artículos con estudiantes específicos
CREATE TABLE IF NOT EXISTS articulos_estudiantes (
    id SERIAL PRIMARY KEY,
    articulo_id UUID NOT NULL REFERENCES articulos(id) ON DELETE CASCADE,
    estudiante_id UUID NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(articulo_id, estudiante_id)
);

-- Registra solicitudes de permiso individuales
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

-- =====================================================
-- PASO 3: ÍNDICES PARA OPTIMIZACIÓN
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_padres_email ON padres(email);
CREATE INDEX IF NOT EXISTS idx_estudiantes_padre ON estudiantes(padre_id);
CREATE INDEX IF NOT EXISTS idx_estudiantes_grado_curso ON estudiantes(grado, curso);
CREATE INDEX IF NOT EXISTS idx_articulos_fecha ON articulos(fecha);
CREATE INDEX IF NOT EXISTS idx_articulos_estudiantes_articulo ON articulos_estudiantes(articulo_id);
CREATE INDEX IF NOT EXISTS idx_articulos_estudiantes_estudiante ON articulos_estudiantes(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_articulo ON permisos_padres(articulo_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_estudiante ON permisos_padres(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_padre ON permisos_padres(padre_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_estado ON permisos_padres(estado);

-- =====================================================
-- PASO 4: HABILITAR RLS (Row Level Security)
-- =====================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE padres ENABLE ROW LEVEL SECURITY;
ALTER TABLE estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE articulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE articulos_estudiantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE permisos_padres ENABLE ROW LEVEL SECURITY;

-- Políticas básicas para desarrollo (permitir todo para usuarios autenticados)
-- Nota: En producción, crear políticas más restrictivas

-- Políticas para usuarios - permitir acceso sin autenticación para login
CREATE POLICY "Enable read access for anon users on usuarios" ON usuarios
FOR SELECT USING (auth.role() = 'anon');

CREATE POLICY "Enable insert for anon users on usuarios" ON usuarios
FOR INSERT WITH CHECK (auth.role() = 'anon');

CREATE POLICY "Enable all operations for authenticated users on usuarios" ON usuarios
FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para padres
CREATE POLICY "Enable read access for authenticated users on padres" ON padres
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Enable insert for authenticated users on padres" ON padres
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users on padres" ON padres
FOR UPDATE USING (auth.role() = 'authenticated');

-- Políticas para estudiantes
CREATE POLICY "Enable all operations for authenticated users on estudiantes" ON estudiantes
FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para artículos
CREATE POLICY "Enable read access for all users on articulos" ON articulos
FOR SELECT USING (permiso_padre = false OR auth.role() = 'authenticated');

CREATE POLICY "Enable all operations for authenticated users on articulos" ON articulos
FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para relaciones artículo-estudiante
CREATE POLICY "Enable all operations for authenticated users on articulos_estudiantes" ON articulos_estudiantes
FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para permisos de padres
CREATE POLICY "Enable all operations for authenticated users on permisos_padres" ON permisos_padres
FOR ALL USING (auth.role() = 'authenticated');

-- =====================================================
-- PASO 6: FUNCIONES Y TRIGGERS
-- =====================================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql' SET search_path = public;

-- Triggers para updated_at
CREATE TRIGGER update_usuarios_updated_at
    BEFORE UPDATE ON usuarios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_padres_updated_at
    BEFORE UPDATE ON padres
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_estudiantes_updated_at
    BEFORE UPDATE ON estudiantes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_articulos_updated_at
    BEFORE UPDATE ON articulos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_permisos_padres_updated_at
    BEFORE UPDATE ON permisos_padres
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- PASO 7: DATOS DE PRUEBA
-- =====================================================

-- Insertar padres de ejemplo
INSERT INTO padres (nombre, email, whatsapp) VALUES
('María González', 'maria.gonzalez@email.com', '3001234567'),
('Carlos Rodríguez', 'carlos.rodriguez@email.com', '3001234568'),
('Ana Martínez', 'ana.martinez@email.com', '3001234569'),
('José García', 'jose.garcia@email.com', '3001234570'),
('Laura López', 'laura.lopez@email.com', '3001234571'),
('Pedro Sánchez', 'pedro.sanchez@email.com', '3001234572'),
('Carmen Jiménez', 'carmen.jimenez@email.com', '3001234573'),
('Antonio Ruiz', 'antonio.ruiz@email.com', '3001234574'),
('Isabel Hernández', 'isabel.hernandez@email.com', '3001234575'),
('Francisco Díaz', 'francisco.diaz@email.com', '3001234576'),
('Pilar Moreno', 'pilar.moreno@email.com', '3001234577'),
('Miguel Álvarez', 'miguel.alvarez@email.com', '3001234578'),
('Teresa Romero', 'teresa.romero@email.com', '3001234579'),
('David Navarro', 'david.navarro@email.com', '3001234580'),
('Cristina Torres', 'cristina.torres@email.com', '3001234581'),
('Alejandro Ramos', 'alejandro.ramos@email.com', '3001234582'),
('Mónica Gil', 'monica.gil@email.com', '3001234583'),
('Rafael Serrano', 'rafael.serrano@email.com', '3001234584'),
('Patricia Vega', 'patricia.vega@email.com', '3001234585'),
('Ángel Castro', 'angel.castro@email.com', '3001234586'),
('Rosa Ortega', 'rosa.ortega@email.com', '3001234587'),
('Fernando Delgado', 'fernando.delgado@email.com', '3001234588'),
('Lucía Guerrero', 'lucia.guerrero@email.com', '3001234589'),
('Pablo Rubio', 'pablo.rubio@email.com', '3001234590'),
('Elena Medina', 'elena.medina@email.com', '3001234591'),
('Sergio Herrera', 'sergio.herrera@email.com', '3001234592'),
('Silvia Cortés', 'silvia.cortes@email.com', '3001234593'),
('Iván Flores', 'ivan.flores@email.com', '3001234594'),
('Nuria Aguilar', 'nuria.aguilar@email.com', '3001234595'),
('Rubén León', 'ruben.leon@email.com', '3001234596')
ON CONFLICT (email) DO NOTHING;

-- Insertar algunos estudiantes de ejemplo (grado 1)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Sofía González', 1, 101, (SELECT id FROM padres WHERE email = 'maria.gonzalez@email.com')),
('Mateo Rodríguez', 1, 101, (SELECT id FROM padres WHERE email = 'carlos.rodriguez@email.com')),
('Valentina Martínez', 1, 101, (SELECT id FROM padres WHERE email = 'ana.martinez@email.com')),
('Lucas García', 1, 102, (SELECT id FROM padres WHERE email = 'jose.garcia@email.com')),
('Isabella López', 1, 102, (SELECT id FROM padres WHERE email = 'laura.lopez@email.com')),
('Diego Sánchez', 1, 102, (SELECT id FROM padres WHERE email = 'pedro.sanchez@email.com')),
('Emma Jiménez', 1, 103, (SELECT id FROM padres WHERE email = 'carmen.jimenez@email.com')),
('Leo Ruiz', 1, 103, (SELECT id FROM padres WHERE email = 'antonio.ruiz@email.com')),
('Mia Hernández', 1, 103, (SELECT id FROM padres WHERE email = 'isabel.hernandez@email.com'))
ON CONFLICT (grado, curso, nombre) DO NOTHING;

-- Insertar artículo de ejemplo
INSERT INTO articulos (titulo, contenido, autor, fecha, seccion, permiso_padre, orden) VALUES
('Bienvenidos al Nuevo Año Escolar', 'Este año prometedor comienza con nuevas oportunidades para nuestros estudiantes...', 'Dirección del Colegio', CURRENT_DATE, 'reflexiones', false, 1)
ON CONFLICT DO NOTHING;

-- =====================================================
-- PASO 8: VERIFICACIÓN FINAL
-- =====================================================

SELECT
    'Estadísticas de la base de datos' as info,
    (SELECT COUNT(*) FROM usuarios) as total_usuarios,
    (SELECT COUNT(*) FROM padres) as total_padres,
    (SELECT COUNT(*) FROM estudiantes) as total_estudiantes,
    (SELECT COUNT(*) FROM articulos) as total_articulos,
    (SELECT COUNT(*) FROM articulos_estudiantes) as total_articulos_estudiantes,
    (SELECT COUNT(*) FROM permisos_padres) as total_permisos;

SELECT
    'Permisos por estado' as info,
    estado,
    COUNT(*) as cantidad
FROM permisos_padres
GROUP BY estado;

SELECT '✅ BASE DE DATOS CONFIGURADA COMPLETAMENTE - Sistema de revista escolar listo para usar' as resultado_final;