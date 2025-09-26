import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { extractFilePathFromUrl, deleteFilesFromStorage } from '@/lib/supabase'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// PUT - Actualizar artículo
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    console.log('=== PUT ARTICLE API CALLED ===')
    console.log('Article ID:', id)

    const body = await request.json()
    console.log('Request body:', JSON.stringify(body, null, 2))

    const { titulo, contenido, seccion, multimedia, autor, permiso_padre, estudiantes } = body

    // Validaciones
    if (!titulo?.trim() || !contenido?.trim() || !autor?.trim()) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // Validar estudiantes si permiso_padre es true
    console.log('permiso_padre:', permiso_padre, 'estudiantes:', estudiantes)
    if (permiso_padre && (!estudiantes || estudiantes.length === 0)) {
      console.log('Validation failed: no students selected for permission required')
      return NextResponse.json({ error: 'Debe seleccionar al menos un estudiante cuando requiere permiso de padres' }, { status: 400 })
    }

    const articuloData = {
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      seccion: seccion || 'portafolios',
      multimedia: multimedia || [],
      autor: autor.trim(),
      permiso_padre: permiso_padre || false
    }

    const { data: articulo, error: articuloError } = await supabaseAdmin
      .from('articulos')
      .update(articuloData)
      .eq('id', id)
      .select()
      .single()

    if (articuloError) {
      console.error('Error updating article:', articuloError)
      return NextResponse.json({ error: 'Error al actualizar artículo' }, { status: 500 })
    }

    // Manejar estudiantes asociados
    if (permiso_padre && estudiantes && estudiantes.length > 0) {
      // Eliminar relaciones existentes
      await supabaseAdmin
        .from('articulos_estudiantes')
        .delete()
        .eq('articulo_id', id)

      // Crear nuevas relaciones
      const articulosEstudiantesData = estudiantes.map((estudianteId: string) => ({
        articulo_id: id,
        estudiante_id: estudianteId
      }))

      const { error: relacionError } = await supabaseAdmin
        .from('articulos_estudiantes')
        .insert(articulosEstudiantesData)

      if (relacionError) {
        console.error('Error updating articulos_estudiantes:', relacionError)
      }

      // Eliminar permisos existentes y crear nuevos
      await supabaseAdmin
        .from('permisos_padres')
        .delete()
        .eq('articulo_id', id)

      // Crear nuevos permisos
      const permisosData = []
      for (const estudianteId of estudiantes) {
        const { data: estudiante } = await supabaseAdmin
          .from('estudiantes')
          .select('padre_id')
          .eq('id', estudianteId)
          .single()

        if (estudiante?.padre_id) {
          permisosData.push({
            articulo_id: id,
            estudiante_id: estudianteId,
            padre_id: estudiante.padre_id,
            estado: 'pendiente',
            fecha_solicitud: new Date().toISOString()
          })
        }
      }

      if (permisosData.length > 0) {
        const { error: permisosError } = await supabaseAdmin
          .from('permisos_padres')
          .insert(permisosData)

        if (permisosError) {
          console.error('Error creating permisos_padres:', permisosError)
        } else {
          // Enviar notificaciones automáticamente
          try {
            await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/admin/notificaciones`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ articulo_id: id })
            })
          } catch (notificationError) {
            console.error('Error sending notifications:', notificationError)
            // No fallar la actualización del artículo por error en notificaciones
          }
        }
      }
    } else {
      // Si ya no requiere permiso, eliminar relaciones y permisos
      await supabaseAdmin
        .from('articulos_estudiantes')
        .delete()
        .eq('articulo_id', id)

      await supabaseAdmin
        .from('permisos_padres')
        .delete()
        .eq('articulo_id', id)
    }

    return NextResponse.json({ article: articulo })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE - Eliminar artículo
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Primero obtener el artículo para acceder a los archivos multimedia
    const { data: articulo, error: fetchError } = await supabaseAdmin
      .from('articulos')
      .select('multimedia')
      .eq('id', id)
      .single()

    if (fetchError) {
      console.error('Error fetching article:', fetchError)
      return NextResponse.json({ error: 'Error al obtener artículo' }, { status: 500 })
    }

    // Si el artículo tiene archivos multimedia, eliminarlos del storage
    if (articulo?.multimedia && Array.isArray(articulo.multimedia) && articulo.multimedia.length > 0) {
      try {
        // Extraer paths de los archivos desde las URLs
        const filePaths = articulo.multimedia
          .map((url: string) => extractFilePathFromUrl(url))
          .filter((path: string | null): path is string => path !== null)

        if (filePaths.length > 0) {
          console.log('Deleting associated files:', filePaths)
          await deleteFilesFromStorage(filePaths)
        }
      } catch (storageError) {
        console.error('Error deleting files from storage:', storageError)
        // No fallar la eliminación del artículo por error en storage
        // Los archivos huérfanos pueden ser limpiados posteriormente
      }
    }

    // Eliminar el artículo de la base de datos
    const { error: deleteError } = await supabaseAdmin
      .from('articulos')
      .delete()
      .eq('id', id)

    if (deleteError) {
      console.error('Error deleting article:', deleteError)
      return NextResponse.json({ error: 'Error al eliminar artículo' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Artículo eliminado correctamente' })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}