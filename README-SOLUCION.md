# 🔧 Solución: Error "Error al obtener artículos"

## 📋 Problema Diagnosticado

El error "Error al obtener artículos" indica que la base de datos de Supabase no está configurada correctamente. Esto puede deberse a:

1. **Tablas no creadas** en Supabase
2. **Políticas RLS** no aplicadas
3. **Bucket de Storage** no creado

## 🛠️ Solución Paso a Paso

### Paso 1: Ejecutar Script de Configuración

1. **Ve a Supabase Dashboard**: https://supabase.com/dashboard
2. **Selecciona tu proyecto**: `revista-escolar-a9dd6`
3. **Ve a SQL Editor**
4. **Copia y pega todo el contenido** del archivo `verify-setup.sql`
5. **Haz clic en "Run"**

Este script:
- ✅ Crea todas las tablas necesarias
- ✅ Inserta usuario administrador por defecto
- ✅ Crea bucket de Supabase Storage
- ✅ Aplica políticas RLS correctas

### Paso 2: Verificar Configuración

Ejecuta el script de verificación:

```bash
# En PowerShell (Windows)
.\test-api.ps1

# O directamente con Node.js
node test-api.js
```

Deberías ver:
```
✅ Conexión exitosa
✅ Tabla "articulos": X registros
✅ Tabla "usuarios": X registros
✅ Bucket "revista-media" encontrado
```

### Paso 3: Reiniciar Aplicación

```bash
# Detén el servidor (Ctrl+C)
npm run dev
```

### Paso 4: Probar Sistema

1. **Ve a la aplicación**: http://localhost:3000
2. **Login como admin**: `admin@colegiosanfrancisco.edu` / `admin123`
3. **Ve a Artículos** → Deberían cargar correctamente
4. **Crea un artículo** con imagen → Debería funcionar

## 📁 Archivos Importantes

- `verify-setup.sql` - Script completo de configuración
- `test-api.js` - Script de verificación
- `test-api.ps1` - Script de PowerShell para Windows

## 🎯 Resultado Esperado

Después de ejecutar `verify-setup.sql`:
- ✅ **Artículos cargan** sin errores
- ✅ **Storage funciona** para subir imágenes
- ✅ **Sistema completamente operativo**

## 🚨 Si Persiste el Error

Si después de ejecutar el SQL aún hay errores:

1. **Revisa los logs** del script de verificación
2. **Verifica las variables de entorno** en `.env.local`
3. **Confirma que el proyecto de Supabase** es correcto

## 📞 Soporte

Si el problema continúa, comparte la salida del comando:
```bash
node test-api.js
```

Esto nos dará información detallada para diagnosticar cualquier problema restante.