import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener permisos pendientes (para padres)
export async function GET(request: NextRequest) {
  try {
    // En un escenario real, obtendríamos el ID del padre desde la autenticación
    // Por ahora, devolveremos todos los permisos pendientes para demo
    const { data, error } = await supabaseAdmin
      .from('permisos_padres')
      .select(`
        id,
        articulo_id,
        estudiante_id,
        padre_id,
        estado,
        fecha_solicitud,
        fecha_respuesta,
        comentarios,
        articulo:articulos (
          id,
          titulo,
          contenido,
          autor,
          fecha,
          multimedia
        ),
        estudiante:estudiantes (
          id,
          nombre,
          grado,
          curso
        ),
        padre:padres (
          id,
          nombre,
          email,
          whatsapp
        )
      `)
      .eq('estado', 'pendiente')
      .order('fecha_solicitud', { ascending: false })

    if (error) {
      console.error('Error fetching permisos:', error)
      return NextResponse.json({ error: 'Error al obtener permisos' }, { status: 500 })
    }

    return NextResponse.json({ permisos: data || [] })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}