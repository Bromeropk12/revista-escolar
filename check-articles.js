// Script para verificar las URLs de multimedia en artículos
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Cargar variables de entorno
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
  console.error('❌ Variables de entorno no encontradas')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkArticles() {
  try {
    console.log('🔍 Verificando artículos y sus URLs multimedia...\n')

    const { data: articles, error } = await supabase
      .from('articulos')
      .select('*')
      .order('fecha', { ascending: false })

    if (error) {
      console.error('❌ Error obteniendo artículos:', error.message)
      return
    }

    console.log(`📝 Encontrados ${articles.length} artículos:\n`)

    articles.forEach((article, index) => {
      console.log(`${index + 1}. "${article.titulo}"`)
      console.log(`   ID: ${article.id}`)
      console.log(`   Multimedia: ${article.multimedia.length} archivos`)

      article.multimedia.forEach((url, i) => {
        console.log(`   ${i + 1}. ${url}`)
        // Verificar si es una URL de Supabase
        if (url.includes('supabase')) {
          console.log(`      ✅ URL de Supabase`)
        } else {
          console.log(`      ⚠️  URL externa`)
        }

        // Verificar extensión
        if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
          console.log(`      🖼️  Imagen`)
        } else if (url.match(/\.(mp4|webm|ogg)$/i)) {
          console.log(`      🎥 Video`)
        } else {
          console.log(`      ❓ Tipo desconocido`)
        }
      })
      console.log('')
    })

    console.log('✅ Verificación completada')

  } catch (error) {
    console.error('❌ Error inesperado:', error.message)
  }
}

checkArticles()