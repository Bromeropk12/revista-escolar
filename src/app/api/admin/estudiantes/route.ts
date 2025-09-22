import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener estudiantes, grados o cursos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const grado = searchParams.get('grado')
    const curso = searchParams.get('curso')

    // Obtener grados disponibles
    if (action === 'grados') {
      const { data, error } = await supabaseAdmin
        .from('estudiantes')
        .select('grado')
        .not('grado', 'is', null)
        .order('grado')

      if (error) {
        console.error('Error fetching grados:', error)
        return NextResponse.json({ error: 'Error al obtener grados' }, { status: 500 })
      }

      // Obtener grados únicos
      const gradosUnicos = [...new Set(data.map(item => item.grado))].sort((a, b) => a - b)

      return NextResponse.json({ grados: gradosUnicos })
    }

    // Obtener cursos de un grado específico
    if (action === 'cursos' && grado) {
      const { data, error } = await supabaseAdmin
        .from('estudiantes')
        .select('curso')
        .eq('grado', parseInt(grado))
        .not('curso', 'is', null)
        .order('curso')

      if (error) {
        console.error('Error fetching cursos:', error)
        return NextResponse.json({ error: 'Error al obtener cursos' }, { status: 500 })
      }

      // Obtener cursos únicos
      const cursosUnicos = [...new Set(data.map(item => item.curso))].sort((a, b) => a - b)

      return NextResponse.json({ cursos: cursosUnicos })
    }

    // Obtener estudiantes filtrados por grado y/o curso
    let query = supabaseAdmin
      .from('estudiantes')
      .select(`
        id,
        nombre,
        grado,
        curso,
        padre_id,
        padres (
          id,
          nombre,
          email,
          whatsapp
        )
      `)
      .order('nombre')

    if (grado) {
      query = query.eq('grado', parseInt(grado))
    }

    if (curso && !isNaN(parseInt(curso))) {
      query = query.eq('curso', parseInt(curso))
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching estudiantes:', error)
      return NextResponse.json({ error: 'Error al obtener estudiantes' }, { status: 500 })
    }

    return NextResponse.json({ estudiantes: data || [] })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}