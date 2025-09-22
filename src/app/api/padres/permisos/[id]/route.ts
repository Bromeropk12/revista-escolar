import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// PUT - Responder a un permiso (aprobar/rechazar)
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { estado, comentarios } = body

    // Validaciones
    if (!['aprobado', 'rechazado'].includes(estado)) {
      return NextResponse.json({ error: 'Estado inválido. Debe ser "aprobado" o "rechazado"' }, { status: 400 })
    }

    // Verificar que el permiso existe y está pendiente
    const { data: permisoActual, error: checkError } = await supabaseAdmin
      .from('permisos_padres')
      .select('estado')
      .eq('id', id)
      .single()

    if (checkError) {
      console.error('Error checking permiso:', checkError)
      return NextResponse.json({ error: 'Permiso no encontrado' }, { status: 404 })
    }

    if (permisoActual.estado !== 'pendiente') {
      return NextResponse.json({ error: 'Este permiso ya ha sido respondido' }, { status: 400 })
    }

    // Actualizar el permiso
    const updateData = {
      estado,
      fecha_respuesta: new Date().toISOString(),
      comentarios: comentarios?.trim() || null
    }

    const { data, error } = await supabaseAdmin
      .from('permisos_padres')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating permiso:', error)
      return NextResponse.json({ error: 'Error al actualizar el permiso' }, { status: 500 })
    }

    // Verificar si todos los permisos del artículo han sido respondidos y están aprobados
    const { data: todosPermisos, error: permisosError } = await supabaseAdmin
      .from('permisos_padres')
      .select('estado')
      .eq('articulo_id', data.articulo_id)

    if (!permisosError && todosPermisos) {
      const todosRespondidos = todosPermisos.every(p => p.estado !== 'pendiente')
      const todosAprobados = todosPermisos.every(p => p.estado === 'aprobado')

      if (todosRespondidos) {
        console.log(`Todos los permisos del artículo ${data.articulo_id} han sido respondidos`)

        // Si todos los permisos están aprobados, publicar automáticamente el artículo
        if (todosAprobados) {
          console.log(`Todos los permisos aprobados - Publicando artículo ${data.articulo_id}`)

          const { error: articuloError } = await supabaseAdmin
            .from('articulos')
            .update({ permiso_padre: false })
            .eq('id', data.articulo_id)

          if (articuloError) {
            console.error('Error al publicar artículo:', articuloError)
          } else {
            console.log(`✅ Artículo ${data.articulo_id} publicado automáticamente`)
          }
        } else {
          console.log(`⚠️ Algunos permisos fueron rechazados - Artículo ${data.articulo_id} NO se publica`)
        }
      }
    }

    return NextResponse.json({
      message: `Permiso ${estado === 'aprobado' ? 'aprobado' : 'rechazado'} exitosamente`,
      permiso: data
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// GET - Obtener un permiso específico
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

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
        articulos!inner (
          id,
          titulo,
          contenido,
          autor,
          fecha,
          multimedia
        ),
        estudiantes!inner (
          id,
          nombre,
          grado,
          curso
        ),
        padres!inner (
          id,
          nombre,
          email,
          whatsapp
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching permiso:', error)
      return NextResponse.json({ error: 'Permiso no encontrado' }, { status: 404 })
    }

    return NextResponse.json({ permiso: data })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}