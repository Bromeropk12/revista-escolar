// Script para verificar el estado de la base de datos
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables de entorno no configuradas')
  console.log('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✅' : '❌')
  console.log('SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✅' : '❌')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkDatabase() {
  try {
    console.log('🔍 Verificando base de datos...\n')

    // Verificar tablas
    console.log('📋 Verificando tablas...')
    const { data: tables, error: tablesError } = await supabase
      .rpc('get_table_names') // Esta función podría no existir
      .select()

    if (tablesError) {
      console.log('⚠️  No se pudo verificar tablas automáticamente')
    }

    // Verificar tabla articulos directamente
    console.log('📝 Verificando tabla "articulos"...')
    const { data: articulos, error: articulosError } = await supabase
      .from('articulos')
      .select('count')
      .limit(1)

    if (articulosError) {
      console.error('❌ Error en tabla articulos:', articulosError.message)
      console.log('💡 Posible causa: Tabla no existe o políticas RLS bloquean acceso')
    } else {
      console.log('✅ Tabla "articulos" existe y es accesible')
    }

    // Verificar tabla usuarios
    console.log('👤 Verificando tabla "usuarios"...')
    const { data: usuarios, error: usuariosError } = await supabase
      .from('usuarios')
      .select('count')
      .limit(1)

    if (usuariosError) {
      console.error('❌ Error en tabla usuarios:', usuariosError.message)
    } else {
      console.log('✅ Tabla "usuarios" existe y es accesible')
    }

    // Verificar storage bucket
    console.log('🗄️  Verificando Supabase Storage...')
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets()

    if (storageError) {
      console.error('❌ Error en Storage:', storageError.message)
    } else {
      const revistaMedia = buckets.find(b => b.name === 'revista-media')
      if (revistaMedia) {
        console.log('✅ Bucket "revista-media" existe')
      } else {
        console.log('⚠️  Bucket "revista-media" no encontrado')
        console.log('📦 Buckets disponibles:', buckets.map(b => b.name))
      }
    }

    console.log('\n📋 Resumen de verificación completada')

  } catch (error) {
    console.error('❌ Error inesperado:', error.message)
  }
}

checkDatabase()