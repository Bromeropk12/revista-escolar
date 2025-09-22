import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener estudiantes y padres
export async function GET() {
  try {
    const [estudiantesRes, padresRes, permisosRes] = await Promise.all([
      supabaseAdmin.from('estudiantes').select('*'),
      supabaseAdmin.from('padres').select('*'),
      supabaseAdmin.from('permisos_padres').select('*')
    ])

    // Manejar errores individuales
    const errors = []
    if (estudiantesRes.error) errors.push({ table: 'estudiantes', error: estudiantesRes.error })
    if (padresRes.error) errors.push({ table: 'padres', error: padresRes.error })
    if (permisosRes.error) errors.push({ table: 'permisos_padres', error: permisosRes.error })

    if (errors.length > 0) {
      console.error('Errores en consultas:', errors)
      return NextResponse.json({
        error: 'Error al obtener datos',
        details: errors
      }, { status: 500 })
    }

    return NextResponse.json({
      estudiantes: estudiantesRes.data || [],
      padres: padresRes.data || [],
      permisos: permisosRes.data || []
    })
  } catch (error: any) {
    console.error('Error interno:', error.message)
    return NextResponse.json({
      error: 'Error interno del servidor',
      details: error.message
    }, { status: 500 })
  }
}

// POST - Crear estudiante y padre
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      estudianteNombre,
      estudianteGrado,
      padreNombre,
      padreEmail,
      padreWhatsapp
    } = body

    // Validaciones
    if (!estudianteNombre?.trim() || !estudianteGrado?.trim() || !padreNombre?.trim() ||
        !padreEmail?.trim() || !padreWhatsapp?.trim()) {
      return NextResponse.json({ error: 'Todos los campos son obligatorios' }, { status: 400 })
    }

    // Validar email
    if (!padreEmail.includes('@')) {
      return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
    }

    // Validar WhatsApp
    const cleanWhatsapp = padreWhatsapp.replace(/\D/g, '')
    const whatsappRegex = /^(\+57|57)?[0-9]{10}$/
    if (!whatsappRegex.test(cleanWhatsapp)) {
      return NextResponse.json({ error: 'Número de WhatsApp inválido' }, { status: 400 })
    }

    console.log('=== CREATING PADRE ===')
    console.log('Email:', padreEmail.toLowerCase())

    // Verificar si el padre ya existe por email
    let { data: existingPadre, error: padreCheckError } = await supabaseAdmin
      .from('padres')
      .select('*')
      .eq('email', padreEmail.toLowerCase())
      .single()

    console.log('Existing padre check:', { existingPadre, error: padreCheckError })

    let padreData;

    if (existingPadre) {
      // El padre ya existe, usar el registro existente
      console.log('Using existing padre:', existingPadre.id)
      padreData = existingPadre;
    } else {
      // Crear nuevo padre
      console.log('Creating new padre with data:', {
        nombre: padreNombre.trim(),
        email: padreEmail.trim().toLowerCase(),
        whatsapp: cleanWhatsapp
      })

      const { data: newPadreData, error: padreError } = await supabaseAdmin
        .from('padres')
        .insert([{
          nombre: padreNombre.trim(),
          email: padreEmail.trim().toLowerCase(),
          whatsapp: cleanWhatsapp
        }])
        .select()
        .single()

      console.log('Padre creation result:', { data: newPadreData, error: padreError })

      if (padreError) {
        console.error('Error creating padre:', padreError)
        return NextResponse.json({ error: 'Error al crear el padre: ' + padreError.message }, { status: 500 })
      }

      padreData = newPadreData;
    }

    // Parsear grado y curso del estudianteGrado (formato esperado: "10-02" o similar)
    const gradoCursoMatch = estudianteGrado.trim().match(/^(\d+)[°\s]*-?\s*(\d+)$/);
    if (!gradoCursoMatch) {
      return NextResponse.json({ error: 'Formato de grado y curso inválido. Use el formato: grado-curso (ej: 10-02)' }, { status: 400 })
    }

    const grado = parseInt(gradoCursoMatch[1]);
    const curso = parseInt(gradoCursoMatch[2]);

    if (grado < 1 || grado > 11 || curso < 1 || curso > 99) {
      return NextResponse.json({ error: 'Grado debe estar entre 1-11 y curso debe ser válido' }, { status: 400 })
    }

    // Crear estudiante
    const { data: estudianteData, error: estudianteError } = await supabaseAdmin
      .from('estudiantes')
      .insert([{
        nombre: estudianteNombre.trim(),
        grado: grado,
        curso: curso,
        padre_id: padreData.id
      }])
      .select()
      .single()

    if (estudianteError) {
      console.error('Error creating estudiante:', estudianteError)
      // Si falla, intentar eliminar el padre creado
      await supabaseAdmin.from('padres').delete().eq('id', padreData.id)
      return NextResponse.json({ error: 'Error al crear el estudiante' }, { status: 500 })
    }

    return NextResponse.json({
      estudiante: estudianteData,
      padre: padreData
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}