-- =====================================================
-- MIGRACIÓN PARA SISTEMA DE PERMISOS DE PADRES
-- =====================================================

-- PASO 1: Crear tabla articulos_estudiantes
-- Relaciona artículos con estudiantes específicos
CREATE TABLE IF NOT EXISTS articulos_estudiantes (
    id SERIAL PRIMARY KEY,
    articulo_id UUID NOT NULL REFERENCES articulos(id) ON DELETE CASCADE,
    estudiante_id UUID NOT NULL REFERENCES estudiantes(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(articulo_id, estudiante_id)
);

-- PASO 2: Crear tabla permisos_padres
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

-- PASO 3: Crear índices para optimización
CREATE INDEX IF NOT EXISTS idx_articulos_estudiantes_articulo ON articulos_estudiantes(articulo_id);
CREATE INDEX IF NOT EXISTS idx_articulos_estudiantes_estudiante ON articulos_estudiantes(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_articulo ON permisos_padres(articulo_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_estudiante ON permisos_padres(estudiante_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_padre ON permisos_padres(padre_id);
CREATE INDEX IF NOT EXISTS idx_permisos_padres_estado ON permisos_padres(estado);

-- PASO 4: Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- PASO 5: Trigger para permisos_padres
CREATE TRIGGER update_permisos_padres_updated_at
    BEFORE UPDATE ON permisos_padres
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- PASO 6: Verificación
SELECT
    'articulos_estudiantes' as tabla,
    COUNT(*) as registros
FROM articulos_estudiantes
UNION ALL
SELECT
    'permisos_padres' as tabla,
    COUNT(*) as registros
FROM permisos_padres;

SELECT '✅ MIGRACIÓN DE PERMISOS COMPLETADA - Sistema de permisos listo' as resultado;