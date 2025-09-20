-- DATOS DE PRUEBA
--------------------------------------------------

-- Insertar usuarios adicionales (contraseñas hasheadas)
INSERT INTO usuarios (email, password, role, nombre) VALUES
('editor@colegiosanfrancisco.edu', '$2b$10$JRGTJOA0aIycAte4XPNuI.j0XxmEKowZfoFE2Jy/R69Kp7PsxZnFO', 'editor', 'Editor Principal')
ON CONFLICT (email) DO NOTHING;

-- Insertar padres de prueba
INSERT INTO padres (nombre, email, whatsapp) VALUES
('María González', 'maria.gonzalez@email.com', '+573001234567'),
('Carlos Rodríguez', 'carlos.rodriguez@email.com', '+573007654321'),
('Ana Martínez', 'ana.martinez@email.com', '+573006543210'),
('Luis Sánchez', 'luis.sanchez@email.com', '+573005432109'),
('Carmen López', 'carmen.lopez@email.com', '+573004321098'),
('José García', 'jose.garcia@email.com', '+573003210987'),
('Patricia Hernández', 'patricia.hernandez@email.com', '+573002109876'),
('Miguel Torres', 'miguel.torres@email.com', '+573001098765'),
('Rosa Díaz', 'rosa.diaz@email.com', '+573000987654'),
('Antonio Ruiz', 'antonio.ruiz@email.com', '+573009876543')
ON CONFLICT (email) DO NOTHING;

-- Insertar estudiantes de prueba
INSERT INTO estudiantes (nombre, grado, padre_id) VALUES
('Sofía González', '10°', (SELECT id FROM padres WHERE email = 'maria.gonzalez@email.com' LIMIT 1)),
('Mateo Rodríguez', '9°', (SELECT id FROM padres WHERE email = 'carlos.rodriguez@email.com' LIMIT 1)),
('Valentina Martínez', '11°', (SELECT id FROM padres WHERE email = 'ana.martinez@email.com' LIMIT 1)),
('Sebastián Sánchez', '8°', (SELECT id FROM padres WHERE email = 'luis.sanchez@email.com' LIMIT 1)),
('Isabella López', '10°', (SELECT id FROM padres WHERE email = 'carmen.lopez@email.com' LIMIT 1)),
('Leonardo García', '9°', (SELECT id FROM padres WHERE email = 'jose.garcia@email.com' LIMIT 1)),
('Emma Hernández', '11°', (SELECT id FROM padres WHERE email = 'patricia.hernandez@email.com' LIMIT 1)),
('Daniel Torres', '8°', (SELECT id FROM padres WHERE email = 'miguel.torres@email.com' LIMIT 1)),
('Olivia Díaz', '10°', (SELECT id FROM padres WHERE email = 'rosa.diaz@email.com' LIMIT 1)),
('Alexander Ruiz', '9°', (SELECT id FROM padres WHERE email = 'antonio.ruiz@email.com' LIMIT 1))
ON CONFLICT (nombre, padre_id) DO NOTHING;

-- Insertar permisos de prueba (requieren artículos existentes)
-- INSERT INTO permisos (articulo_id, padre_id, aprobado, fecha_envio) VALUES
-- ('uuid-del-articulo-1', (SELECT id FROM padres WHERE email = 'maria.gonzalez@email.com' LIMIT 1), true, NOW() - INTERVAL '2 days'),
-- ('uuid-del-articulo-2', (SELECT id FROM padres WHERE email = 'carlos.rodriguez@email.com' LIMIT 1), false, NOW() - INTERVAL '1 day'),
-- ('uuid-del-articulo-3', (SELECT id FROM padres WHERE email = 'ana.martinez@email.com' LIMIT 1), true, NOW() - INTERVAL '3 days')
-- ON CONFLICT (articulo_id, padre_id) DO NOTHING;

--------------------------------------------------
-- VERIFICAR DATOS INSERTADOS
--------------------------------------------------
SELECT 'Usuarios:' as tabla, COUNT(*) as cantidad FROM usuarios
UNION ALL
SELECT 'Padres:', COUNT(*) FROM padres
UNION ALL
SELECT 'Estudiantes:', COUNT(*) FROM estudiantes
UNION ALL
SELECT 'Permisos:', COUNT(*) FROM permisos;