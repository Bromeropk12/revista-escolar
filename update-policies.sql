-- Actualizar políticas RLS para usar service role en lugar de auth.role() = 'admin'

-- Eliminar políticas antiguas si existen
DROP POLICY IF EXISTS "Articles are insertable by admins" ON articulos;
DROP POLICY IF EXISTS "Articles are updatable by admins" ON articulos;
DROP POLICY IF EXISTS "Articles are deletable by admins" ON articulos;
DROP POLICY IF EXISTS "Parents are manageable by admins" ON padres;
DROP POLICY IF EXISTS "Students are manageable by admins" ON estudiantes;
DROP POLICY IF EXISTS "Permissions are manageable by admins" ON permisos;

-- Reemplazar políticas existentes con service role
DROP POLICY IF EXISTS "Articles are manageable by service role" ON articulos;
DROP POLICY IF EXISTS "Parents are manageable by service role" ON padres;
DROP POLICY IF EXISTS "Students are manageable by service role" ON estudiantes;
DROP POLICY IF EXISTS "Permissions are manageable by service role" ON permisos;

-- Crear nuevas políticas que usan service role
CREATE POLICY "Articles are manageable by service role" ON articulos FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Parents are manageable by service role" ON padres FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Students are manageable by service role" ON estudiantes FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Permissions are manageable by service role" ON permisos FOR ALL USING (auth.role() = 'service_role');