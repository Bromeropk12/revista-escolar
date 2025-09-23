-- =====================================================
-- MIGRACIÓN: AGREGAR TABLA PARA HISTORIAL DE RECORDATORIOS
-- =====================================================

-- Tabla para almacenar el historial de envíos de recordatorios
CREATE TABLE IF NOT EXISTS recordatorios_enviados (
    id SERIAL PRIMARY KEY,
    permiso_id INTEGER NOT NULL REFERENCES permisos_padres(id) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL DEFAULT 'recordatorio' CHECK (tipo IN ('recordatorio', 'notificacion_inicial')),
    fecha_envio TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    exito BOOLEAN NOT NULL DEFAULT true,
    error_mensaje TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_recordatorios_permiso ON recordatorios_enviados(permiso_id);
CREATE INDEX IF NOT EXISTS idx_recordatorios_fecha ON recordatorios_enviados(fecha_envio);
CREATE INDEX IF NOT EXISTS idx_recordatorios_tipo ON recordatorios_enviados(tipo);

-- Habilitar RLS
ALTER TABLE recordatorios_enviados ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad
CREATE POLICY "Enable all operations for authenticated users on recordatorios_enviados" ON recordatorios_enviados
FOR ALL USING (auth.role() = 'authenticated');

-- Trigger para updated_at (aunque no tenemos updated_at en esta tabla, mantenemos consistencia)
CREATE TRIGGER update_recordatorios_enviados_created_at
    BEFORE INSERT ON recordatorios_enviados
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

SELECT '✅ Tabla recordatorios_enviados creada exitosamente' as resultado;