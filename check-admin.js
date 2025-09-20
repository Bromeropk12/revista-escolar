// Script para verificar y crear usuario admin
const { createClient } = require('@supabase/supabase-js')
const bcrypt = require('bcryptjs')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Variables de entorno no configuradas')
  console.error('Asegúrate de tener NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function checkAndCreateAdmin() {
  try {
    console.log('Verificando usuario admin...')

    // Verificar si existe la tabla usuarios
    const { data: tables, error: tablesError } = await supabase
      .from('usuarios')
      .select('*')
      .limit(1)

    if (tablesError) {
      console.error('Error accediendo a la tabla usuarios:', tablesError.message)
      console.log('Asegúrate de ejecutar el archivo database-schema.sql en Supabase')
      return
    }

    // Verificar si existe el usuario admin
    const { data: adminUser, error: userError } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', 'admin@colegiosanfrancisco.edu')
      .single()

    if (userError && userError.code !== 'PGRST116') {
      console.error('Error verificando usuario admin:', userError.message)
      return
    }

    if (adminUser) {
      console.log('✅ Usuario admin encontrado:', adminUser.email)
      console.log('Rol:', adminUser.role)

      // Verificar contraseña
      const isValid = await bcrypt.compare('admin123', adminUser.password)
      console.log('Contraseña válida:', isValid ? '✅' : '❌')

      if (!isValid) {
        console.log('La contraseña no coincide. Recreando usuario admin...')
        await recreateAdmin()
      }
    } else {
      console.log('Usuario admin no encontrado. Creando...')
      await createAdmin()
    }

  } catch (error) {
    console.error('Error inesperado:', error)
  }
}

async function createAdmin() {
  try {
    const hashedPassword = await bcrypt.hash('admin123', 10)

    const { data, error } = await supabase
      .from('usuarios')
      .insert([{
        email: 'admin@colegiosanfrancisco.edu',
        password: hashedPassword,
        role: 'admin',
        nombre: 'Administrador'
      }])
      .select()

    if (error) {
      console.error('Error creando usuario admin:', error.message)
    } else {
      console.log('✅ Usuario admin creado exitosamente')
      console.log('Email: admin@colegiosanfrancisco.edu')
      console.log('Contraseña: admin123')
    }
  } catch (error) {
    console.error('Error en createAdmin:', error)
  }
}

async function recreateAdmin() {
  try {
    // Primero eliminar el usuario existente
    await supabase
      .from('usuarios')
      .delete()
      .eq('email', 'admin@colegiosanfrancisco.edu')

    // Luego crear uno nuevo
    await createAdmin()
  } catch (error) {
    console.error('Error recreando admin:', error)
  }
}

// Ejecutar verificación
checkAndCreateAdmin()