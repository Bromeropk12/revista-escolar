-- =====================================================
-- SCRIPT COMPLETO PARA CONFIGURAR LA BASE DE DATOS
-- Sistema de Revista Escolar con Permisos de Padres
-- Y Sistema de Perfil Completo para Administradores
-- =====================================================

-- =====================================================
-- PASO 1: CREAR TABLAS BASE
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
-- PASO 5: FUNCIONES Y TRIGGERS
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
-- PASO 6: TABLA PARA HISTORIAL DE RECORDATORIOS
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
-- PASO 6.5: TABLA PARA LOGS DE SEGURIDAD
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


-- =====================================================
-- PASO 7: DATOS DE PRUEBA
-- =====================================================

-- Insertar padres de ejemplo
INSERT INTO padres (nombre, email) VALUES
('María González', 'maria.gonzalez@email.com'),
('Carlos Rodríguez', 'carlos.rodriguez@email.com'),
('Ana Martínez', 'ana.martinez@email.com'),
('José García', 'jose.garcia@email.com'),
('Laura López', 'laura.lopez@email.com'),
('Pedro Sánchez', 'pedro.sanchez@email.com'),
('Carmen Jiménez', 'carmen.jimenez@email.com'),
('Antonio Ruiz', 'antonio.ruiz@email.com'),
('Isabel Hernández', 'isabel.hernandez@email.com'),
('Francisco Díaz', 'francisco.diaz@email.com'),
('Pilar Moreno', 'pilar.moreno@email.com'),
('Miguel Álvarez', 'miguel.alvarez@email.com'),
('Teresa Romero', 'teresa.romero@email.com'),
('David Navarro', 'david.navarro@email.com'),
('Cristina Torres', 'cristina.torres@email.com'),
('Alejandro Ramos', 'alejandro.ramos@email.com'),
('Mónica Gil', 'monica.gil@email.com'),
('Rafael Serrano', 'rafael.serrano@email.com'),
('Patricia Vega', 'patricia.vega@email.com'),
('Ángel Castro', 'angel.castro@email.com'),
('Rosa Ortega', 'rosa.ortega@email.com'),
('Fernando Delgado', 'fernando.delgado@email.com'),
('Lucía Guerrero', 'lucia.guerrero@email.com'),
('Pablo Rubio', 'pablo.rubio@email.com'),
('Elena Medina', 'elena.medina@email.com'),
('Sergio Herrera', 'sergio.herrera@email.com'),
('Silvia Cortés', 'silvia.cortes@email.com'),
('Iván Flores', 'ivan.flores@email.com'),
('Nuria Aguilar', 'nuria.aguilar@email.com'),
('Rubén León', 'ruben.leon@email.com')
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
-- PASO 8: CONFIGURACIÓN DE STORAGE (INSTRUCCIONES)
-- =====================================================

-- INSTRUCCIONES PARA CONFIGURAR STORAGE EN SUPABASE DASHBOARD:
--
-- 1. Ir a Storage en el Dashboard de Supabase
-- 2. Crear un nuevo bucket llamado 'profile-photos'
-- 3. Marcar como "Public bucket"
-- 4. Crear las siguientes políticas en SQL Editor:

-- CREATE POLICY "Profile photos are publicly accessible" ON storage.objects
-- FOR SELECT USING (bucket_id = 'profile-photos');
--
-- CREATE POLICY "Users can upload their own profile photos" ON storage.objects
-- FOR INSERT WITH CHECK (bucket_id = 'profile-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
--
-- CREATE POLICY "Users can update their own profile photos" ON storage.objects
-- FOR UPDATE USING (bucket_id = 'profile-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
--
-- CREATE POLICY "Users can delete their own profile photos" ON storage.objects
-- FOR DELETE USING (bucket_id = 'profile-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- =====================================================
-- PASO 9: VERIFICACIÓN FINAL
-- =====================================================

SELECT
    'Estadísticas de la base de datos' as info,
    (SELECT COUNT(*) FROM usuarios) as total_usuarios,
    (SELECT COUNT(*) FROM padres) as total_padres,
    (SELECT COUNT(*) FROM estudiantes) as total_estudiantes,
    (SELECT COUNT(*) FROM articulos) as total_articulos,
    (SELECT COUNT(*) FROM articulos_estudiantes) as total_articulos_estudiantes,
    (SELECT COUNT(*) FROM permisos_padres) as total_permisos,
    (SELECT COUNT(*) FROM recordatorios_enviados) as total_recordatorios;

SELECT
    'Permisos por estado' as info,
    estado,
    COUNT(*) as cantidad
FROM permisos_padres
GROUP BY estado;

SELECT
    'Campos de perfil de usuarios' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'usuarios'
AND column_name IN ('foto_perfil', 'telefono', 'fecha_nacimiento', 'bio', 'ultimo_acceso')
ORDER BY ordinal_position;

SELECT '✅ BASE DE DATOS CONFIGURADA COMPLETAMENTE - Sistema de revista escolar con perfil de administradores listo para usar' as resultado_final;