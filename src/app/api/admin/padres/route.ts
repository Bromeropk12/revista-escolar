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
      supabaseAdmin.from('permisos').select('*')
    ])

    if (estudiantesRes.error || padresRes.error || permisosRes.error) {
      console.error('Error fetching data:', {
        estudiantes: estudiantesRes.error,
        padres: padresRes.error,
        permisos: permisosRes.error
      })
      return NextResponse.json({ error: 'Error al obtener datos' }, { status: 500 })
    }

    return NextResponse.json({
      estudiantes: estudiantesRes.data || [],
      padres: padresRes.data || [],
      permisos: permisosRes.data || []
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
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

    // Verificar si el email ya existe
    const { data: existingPadre } = await supabaseAdmin
      .from('padres')
      .select('email')
      .eq('email', padreEmail.toLowerCase())
      .single()

    if (existingPadre) {
      return NextResponse.json({ error: 'Ya existe un padre con este email' }, { status: 409 })
    }

    // Crear padre
    const { data: padreData, error: padreError } = await supabaseAdmin
      .from('padres')
      .insert([{
        nombre: padreNombre.trim(),
        email: padreEmail.trim().toLowerCase(),
        whatsapp: cleanWhatsapp
      }])
      .select()
      .single()

    if (padreError) {
      console.error('Error creating padre:', padreError)
      return NextResponse.json({ error: 'Error al crear el padre' }, { status: 500 })
    }

    // Crear estudiante
    const { data: estudianteData, error: estudianteError } = await supabaseAdmin
      .from('estudiantes')
      .insert([{
        nombre: estudianteNombre.trim(),
        grado: estudianteGrado.trim(),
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