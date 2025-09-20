-- Crear bucket de Supabase Storage para archivos multimedia
-- Ejecutar en Supabase SQL Editor

-- Crear bucket 'revista-media' si no existe
INSERT INTO storage.buckets (id, name, public)
VALUES ('revista-media', 'revista-media', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas para el bucket (permitir uploads públicos para desarrollo)
CREATE POLICY "Public Access" ON storage.objects
FOR ALL USING (bucket_id = 'revista-media');

-- Política específica para uploads (todos pueden subir)
CREATE POLICY "Allow uploads" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'revista-media');

-- Política para lectura pública
CREATE POLICY "Allow public read" ON storage.objects
FOR SELECT USING (bucket_id = 'revista-media');