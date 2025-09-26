-- =====================================================
-- SCRIPT PARA AGREGAR SISTEMA DE LOGS DE SEGURIDAD
-- Ejecutar en Supabase SQL Editor
-- =====================================================

-- Tabla para almacenar logs de eventos de seguridad
CREATE TABLE IF NOT EXISTS security_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN (
        'login_success', 'login_failed', 'logout', 'password_change',
        'password_reset_request', 'password_reset_complete', 'account_locked',
        'suspicious_activity', 'rate_limit_exceeded', 'admin_action'
    )),
    user_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    email VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    metadata JSONB DEFAULT '{}',
    severity VARCHAR(20) DEFAULT 'info' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para optimización de logs de seguridad
CREATE INDEX IF NOT EXISTS idx_security_logs_event_type ON security_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_security_logs_user_id ON security_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_security_logs_email ON security_logs(email);
CREATE INDEX IF NOT EXISTS idx_security_logs_created_at ON security_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_logs_ip_address ON security_logs(ip_address);
CREATE INDEX IF NOT EXISTS idx_security_logs_severity ON security_logs(severity);

-- Habilitar RLS
ALTER TABLE security_logs ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad - solo administradores pueden leer logs
CREATE POLICY "Enable read access for admin users on security_logs" ON security_logs
FOR SELECT USING (
    auth.role() = 'authenticated' AND
    EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Enable insert for authenticated users on security_logs" ON security_logs
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Políticas para usuarios autenticados (solo pueden insertar sus propios logs)
CREATE POLICY "Users can insert their own security logs" ON security_logs
FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Verificación
SELECT '✅ TABLA security_logs CREADA EXITOSAMENTE' as resultado;

-- Mostrar estructura de la tabla
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'security_logs'
ORDER BY ordinal_position;