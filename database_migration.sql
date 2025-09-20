-- Migración para agregar campo de orden a la tabla articulos
-- Ejecutar en Supabase SQL Editor

ALTER TABLE articulos ADD COLUMN orden INTEGER DEFAULT 0;

-- Actualizar artículos existentes con orden basado en fecha (más antiguos primero)
UPDATE articulos SET orden = (
  SELECT COUNT(*) + 1
  FROM articulos a2
  WHERE a2.fecha < articulos.fecha
  OR (a2.fecha = articulos.fecha AND a2.id < articulos.id)
);

-- Crear índice para optimizar consultas por orden
CREATE INDEX idx_articulos_orden ON articulos(orden);

-- Verificar la migración
SELECT id, titulo, orden, fecha FROM articulos ORDER BY orden;