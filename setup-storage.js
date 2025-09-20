// Script para configurar Supabase Storage
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables de entorno no configuradas')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function setupStorage() {
  try {
    console.log('🚀 Configurando Supabase Storage...')

    // Crear bucket
    console.log('📦 Creando bucket "revista-media"...')
    const { data: bucketData, error: bucketError } = await supabase.storage.createBucket('revista-media', {
      public: true,
      allowedMimeTypes: ['image/*', 'video/*'],
      fileSizeLimit: 10485760 // 10MB
    })

    if (bucketError && !bucketError.message.includes('already exists')) {
      console.error('❌ Error creando bucket:', bucketError)
    } else {
      console.log('✅ Bucket creado o ya existe')
    }

    // Verificar bucket
    const { data: buckets, error: listError } = await supabase.storage.listBuckets()
    const bucketExists = buckets?.find(b => b.name === 'revista-media')

    if (bucketExists) {
      console.log('✅ Bucket "revista-media" configurado correctamente')
      console.log('📊 Detalles del bucket:', {
        id: bucketExists.id,
        name: bucketExists.name,
        public: bucketExists.public,
        created_at: bucketExists.created_at
      })
    } else {
      console.error('❌ Bucket no encontrado')
    }

    console.log('🎉 Configuración de Storage completada!')

  } catch (error) {
    console.error('❌ Error en configuración:', error)
  }
}

setupStorage()