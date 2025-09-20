// Script para probar la API directamente
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Cargar variables de entorno desde .env.local
function loadEnv() {
  try {
    const envPath = path.join(__dirname, '.env.local')
    const envContent = fs.readFileSync(envPath, 'utf8')
    const envLines = envContent.split('\n')

    envLines.forEach(line => {
      const match = line.match(/^\s*([^#][^=]+)=(.*)$/)
      if (match) {
        const key = match[1].trim()
        const value = match[2].trim()
        process.env[key] = value
      }
    })
  } catch (error) {
    console.error('❌ Error cargando .env.local:', error.message)
    process.exit(1)
  }
}

loadEnv()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables de entorno no encontradas en .env.local')
  console.log('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✅' : '❌')
  console.log('SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✅' : '❌')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function testAPI() {
  try {
    console.log('🧪 Probando conexión a Supabase...\n')

    // Probar conexión básica
    console.log('1. Probando consulta básica...')
    const { data: testData, error: testError } = await supabase
      .from('usuarios')
      .select('count')
      .limit(1)

    if (testError) {
      console.error('❌ Error de conexión:', testError.message)
      return
    }
    console.log('✅ Conexión exitosa\n')

    // Verificar tablas
    console.log('2. Verificando tablas...')

    const tables = ['usuarios', 'padres', 'estudiantes', 'articulos']
    for (const table of tables) {
      try {
        const { count, error } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true })

        if (error) {
          console.log(`❌ Tabla "${table}": Error - ${error.message}`)
        } else {
          console.log(`✅ Tabla "${table}": ${count} registros`)
        }
      } catch (err) {
        console.log(`❌ Tabla "${table}": Error de acceso`)
      }
    }

    console.log('\n3. Probando consulta de artículos...')
    const { data: articles, error: articlesError } = await supabase
      .from('articulos')
      .select('*')
      .order('fecha', { ascending: false })

    if (articlesError) {
      console.error('❌ Error obteniendo artículos:', articlesError.message)
    } else {
      console.log(`✅ Artículos obtenidos: ${articles.length}`)
      if (articles.length > 0) {
        console.log('📝 Primer artículo:', {
          id: articles[0].id,
          titulo: articles[0].titulo,
          autor: articles[0].autor
        })
      }
    }

    console.log('\n4. Verificando Storage...')
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets()

    if (storageError) {
      console.error('❌ Error en Storage:', storageError.message)
    } else {
      const revistaMedia = buckets.find(b => b.name === 'revista-media')
      if (revistaMedia) {
        console.log('✅ Bucket "revista-media" encontrado')
      } else {
        console.log('⚠️  Bucket "revista-media" no encontrado')
        console.log('📦 Buckets disponibles:', buckets.map(b => b.name))
      }
    }

    console.log('\n🎉 Pruebas completadas!')

  } catch (error) {
    console.error('❌ Error inesperado:', error.message)
  }
}

testAPI()