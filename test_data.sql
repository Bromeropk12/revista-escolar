-- =====================================================
-- SCRIPT PARA CREAR DATOS DE PRUEBA
-- 3 estudiantes por grado y curso
-- =====================================================

-- NOTA: Si ya ejecutaste este script antes, descomenta las siguientes líneas para limpiar datos:
-- DELETE FROM estudiantes;
-- DELETE FROM padres;

-- =====================================================
-- INSERTAR PADRES DE EJEMPLO
-- =====================================================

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

-- =====================================================
-- INSERTAR ESTUDIANTES
-- 3 estudiantes por grado y curso (11 grados × 3 cursos × 3 estudiantes = 99 estudiantes)
-- =====================================================

-- GRADO 1 (Cursos: 101, 102, 103)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Sofía González', 1, 101, (SELECT id FROM padres WHERE email = 'maria.gonzalez@email.com')),
('Mateo Rodríguez', 1, 101, (SELECT id FROM padres WHERE email = 'carlos.rodriguez@email.com')),
('Valentina Martínez', 1, 101, (SELECT id FROM padres WHERE email = 'ana.martinez@email.com')),
('Lucas García', 1, 102, (SELECT id FROM padres WHERE email = 'jose.garcia@email.com')),
('Isabella López', 1, 102, (SELECT id FROM padres WHERE email = 'laura.lopez@email.com')),
('Diego Sánchez', 1, 102, (SELECT id FROM padres WHERE email = 'pedro.sanchez@email.com')),
('Emma Jiménez', 1, 103, (SELECT id FROM padres WHERE email = 'carmen.jimenez@email.com')),
('Leo Ruiz', 1, 103, (SELECT id FROM padres WHERE email = 'antonio.ruiz@email.com')),
('Mia Hernández', 1, 103, (SELECT id FROM padres WHERE email = 'isabel.hernandez@email.com'));

-- GRADO 2 (Cursos: 201, 202, 203)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Alejandro Díaz', 2, 201, (SELECT id FROM padres WHERE email = 'francisco.diaz@email.com')),
('Camila Moreno', 2, 201, (SELECT id FROM padres WHERE email = 'pilar.moreno@email.com')),
('Daniel Álvarez', 2, 201, (SELECT id FROM padres WHERE email = 'miguel.alvarez@email.com')),
('Victoria Romero', 2, 202, (SELECT id FROM padres WHERE email = 'teresa.romero@email.com')),
('Gabriel Navarro', 2, 202, (SELECT id FROM padres WHERE email = 'david.navarro@email.com')),
('Luna Torres', 2, 202, (SELECT id FROM padres WHERE email = 'cristina.torres@email.com')),
('Matías Ramos', 2, 203, (SELECT id FROM padres WHERE email = 'alejandro.ramos@email.com')),
('Valeria Gil', 2, 203, (SELECT id FROM padres WHERE email = 'monica.gil@email.com')),
('Thiago Serrano', 2, 203, (SELECT id FROM padres WHERE email = 'rafael.serrano@email.com'));

-- GRADO 3 (Cursos: 301, 302, 303)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Olivia Vega', 3, 301, 19), ('Ian Castro', 3, 301, 20), ('Abigail Ortega', 3, 301, 21),
('Ethan Delgado', 3, 302, 22), ('Samantha Guerrero', 3, 302, 23), ('Noah Rubio', 3, 302, 24),
('Ava Medina', 3, 303, 25), ('Liam Herrera', 3, 303, 26), ('Sophia Cortés', 3, 303, 27);

-- GRADO 4 (Cursos: 401, 402, 403)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Jackson Flores', 4, 401, 28), ('Harper Aguilar', 4, 401, 29), ('Sebastian León', 4, 401, 30),
('Amelia Peña', 4, 402, 1), ('Benjamin Morales', 4, 402, 2), ('Evelyn Castro', 4, 402, 3),
('Lucas Delgado', 4, 403, 4), ('Charlotte Guerrero', 4, 403, 5), ('Henry Rubio', 4, 403, 6);

-- GRADO 5 (Cursos: 501, 502, 503)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Mia Medina', 5, 501, 7), ('Alexander Herrera', 5, 501, 8), ('Isabella Cortés', 5, 501, 9),
('William Flores', 5, 502, 10), ('Sofia Aguilar', 5, 502, 11), ('James León', 5, 502, 12),
('Olivia Peña', 5, 503, 13), ('Benjamin Morales', 5, 503, 14), ('Emma Castro', 5, 503, 15);

-- GRADO 6 (Cursos: 601, 602, 603)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Lucas Delgado', 6, 601, 16), ('Charlotte Guerrero', 6, 601, 17), ('Henry Rubio', 6, 601, 18),
('Amelia Medina', 6, 602, 19), ('Mason Herrera', 6, 602, 20), ('Harper Cortés', 6, 602, 21),
('Evelyn Flores', 6, 603, 22), ('Logan Aguilar', 6, 603, 23), ('Abigail León', 6, 603, 24);

-- GRADO 7 (Cursos: 701, 702, 703)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Ethan Peña', 7, 701, 25), ('Elizabeth Morales', 7, 701, 26), ('Aiden Castro', 7, 701, 27),
('Ella Delgado', 7, 702, 28), ('Jackson Guerrero', 7, 702, 29), ('Scarlett Rubio', 7, 702, 30),
('Sebastian Medina', 7, 703, 1), ('Victoria Herrera', 7, 703, 2), ('Jack Cortés', 7, 703, 3);

-- GRADO 8 (Cursos: 801, 802, 803)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Chloe Flores', 8, 801, 4), ('Owen Aguilar', 8, 801, 5), ('Lily León', 8, 801, 6),
('Carter Peña', 8, 802, 7), ('Grace Morales', 8, 802, 8), ('Julian Castro', 8, 802, 9),
('Zoe Delgado', 8, 803, 10), ('Levi Guerrero', 8, 803, 11), ('Nora Rubio', 8, 803, 12);

-- GRADO 9 (Cursos: 901, 902, 903)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Ryan Medina', 9, 901, 13), ('Hannah Herrera', 9, 901, 14), ('Dylan Cortés', 9, 901, 15),
('Lillian Flores', 9, 902, 16), ('Luca Aguilar', 9, 902, 17), ('Layla León', 9, 902, 18),
('Jayden Peña', 9, 903, 19), ('Zoey Morales', 9, 903, 20), ('Grayson Castro', 9, 903, 21);

-- GRADO 10 (Cursos: 1001, 1002, 1003)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Penelope Delgado', 10, 1001, 22), ('Cameron Guerrero', 10, 1001, 23), ('Madelyn Rubio', 10, 1001, 24),
('Ezekiel Medina', 10, 1002, 25), ('Savannah Herrera', 10, 1002, 26), ('Mateo Cortés', 10, 1002, 27),
('Brooklyn Flores', 10, 1003, 28), ('Lincoln Aguilar', 10, 1003, 29), ('Bella León', 10, 1003, 30);

-- GRADO 11 (Cursos: 1101, 1102, 1103)
INSERT INTO estudiantes (nombre, grado, curso, padre_id) VALUES
('Nathan Peña', 11, 1101, 1), ('Stella Morales', 11, 1101, 2), ('Leah Castro', 11, 1101, 3),
('Isaiah Delgado', 11, 1102, 4), ('Natalie Guerrero', 11, 1102, 5), ('Joseph Rubio', 11, 1102, 6),
('Audrey Medina', 11, 1103, 7), ('Samuel Herrera', 11, 1103, 8), ('Claire Cortés', 11, 1103, 9);

-- =====================================================
-- VERIFICACIÓN FINAL
-- =====================================================

SELECT
    'Estadísticas de datos de prueba' as info,
    (SELECT COUNT(*) FROM padres) as total_padres,
    (SELECT COUNT(*) FROM estudiantes) as total_estudiantes;

SELECT
    grado,
    COUNT(*) as estudiantes,
    COUNT(DISTINCT curso) as cursos
FROM estudiantes
GROUP BY grado
ORDER BY grado;

SELECT '✅ DATOS DE PRUEBA CREADOS EXITOSAMENTE - Sistema listo para pruebas' as resultado_final;