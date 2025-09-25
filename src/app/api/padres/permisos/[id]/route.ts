import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener permisos pendientes para un artículo específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: articuloId } = await params

    // Obtener parámetros de la URL para autenticación del padre
    const { searchParams } = new URL(request.url)
    const padreId = searchParams.get('padre_id')
    const token = searchParams.get('token')

    if (!padreId && !token) {
      return NextResponse.json({
        error: 'Se requiere identificación del padre (padre_id o token)'
      }, { status: 401 })
    }

    // Verificar que el artículo existe y requiere permiso
    const { data: articulo, error: articuloError } = await supabaseAdmin
      .from('articulos')
      .select('id, titulo, permiso_padre')
      .eq('id', articuloId)
      .single()

    if (articuloError || !articulo) {
      return NextResponse.json({
        error: 'Artículo no encontrado'
      }, { status: 404 })
    }

    if (!articulo.permiso_padre) {
      return NextResponse.json({
        error: 'Este artículo no requiere permiso de padres'
      }, { status: 400 })
    }

    // Construir la consulta base
    let query = supabaseAdmin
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
          email
        )
      `)
      .eq('articulo_id', articuloId)
      .eq('estado', 'pendiente')

    // Filtrar por padre si se proporciona padre_id
    if (padreId) {
      query = query.eq('padre_id', padreId)
    }

    // TODO: Implementar verificación de token único por padre
    // if (token) {
    //   // Verificar token y obtener padre_id
    // }

    const { data, error } = await query.order('fecha_solicitud', { ascending: false })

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

// PUT - Actualizar estado de un permiso específico
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: articuloId } = await params
    const { permisoId, estado, comentarios, padreId } = await request.json()

    if (!permisoId || !estado) {
      return NextResponse.json({
        error: 'Se requieren permisoId y estado'
      }, { status: 400 })
    }

    if (!['aprobado', 'rechazado'].includes(estado)) {
      return NextResponse.json({
        error: 'Estado inválido'
      }, { status: 400 })
    }

    // Verificar que el permiso existe, pertenece al artículo y al padre
    let query = supabaseAdmin
      .from('permisos_padres')
      .select('id, articulo_id, padre_id, estado')
      .eq('id', permisoId)
      .eq('articulo_id', articuloId)

    if (padreId) {
      query = query.eq('padre_id', padreId)
    }

    const { data: permiso, error: permisoError } = await query.single()

    if (permisoError || !permiso) {
      return NextResponse.json({
        error: 'Permiso no encontrado o no tienes acceso'
      }, { status: 404 })
    }

    // Permitir cambiar de rechazado a pendiente para administradores
    if (permiso.estado !== 'pendiente' && estado !== 'pendiente') {
      return NextResponse.json({
        error: 'Este permiso ya ha sido procesado'
      }, { status: 400 })
    }

    // Actualizar el permiso
    const updateData: any = {
      estado,
      comentarios
    }

    // Solo actualizar fecha_respuesta si no es un cambio de rechazado a pendiente
    if (!(permiso.estado === 'rechazado' && estado === 'pendiente')) {
      updateData.fecha_respuesta = new Date().toISOString()
    }

    const { error: updateError } = await supabaseAdmin
      .from('permisos_padres')
      .update(updateData)
      .eq('id', permisoId)

    if (updateError) {
      console.error('Error updating permiso:', updateError)
      return NextResponse.json({
        error: 'Error al actualizar el permiso'
      }, { status: 500 })
    }

    // Solo ejecutar lógica de publicación automática si se está aprobando (no si se está cambiando de rechazado a pendiente)
    if (estado === 'aprobado' && permiso.estado === 'pendiente') {
      // Verificar si todos los permisos han sido aprobados
      const { data: permisos, error: permisosError } = await supabaseAdmin
        .from('permisos_padres')
        .select('estado')
        .eq('articulo_id', articuloId)

      if (permisosError) {
        console.error('Error verificando permisos:', permisosError)
      } else {
        const todosAprobados = permisos.every(p => p.estado === 'aprobado')
        if (todosAprobados) {
          // Actualizar el artículo a publicado
          const { error: articuloError } = await supabaseAdmin
            .from('articulos')
            .update({ permiso_padre: false }) // false indica que ya no requiere permiso (está aprobado)
            .eq('id', articuloId)

          if (articuloError) {
            console.error('Error actualizando estado del artículo:', articuloError)
          } else {
            console.log('✅ Artículo publicado automáticamente tras aprobación de todos los padres')
          }
        }
      }
    }

    return NextResponse.json({
      message: 'Permiso actualizado exitosamente',
      publicado: estado === 'aprobado'
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}