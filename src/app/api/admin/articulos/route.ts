import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener todos los artículos
export async function GET() {
  try {
    console.log('=== GET ARTICLES API CALLED ===')

    // Verificar conexión a Supabase
    console.log('Supabase URL:', supabaseUrl ? 'Configurado' : 'No configurado')
    console.log('Service Key:', supabaseServiceKey ? 'Configurado' : 'No configurado')

    const { data, error } = await supabaseAdmin
      .from('articulos')
      .select(`
        *,
        estudiantes:articulos_estudiantes(
          estudiante_id,
          estudiante:estudiantes(
            id,
            nombre,
            grado,
            curso,
            padre:padres(
              id,
              nombre,
              email
            )
          )
        )
      `)
      .order('fecha', { ascending: false })

    console.log('Query result:', { data: data?.length || 0, error })

    if (error) {
      console.error('Supabase error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      })
      return NextResponse.json({
        error: 'Error al obtener artículos',
        details: error.message
      }, { status: 500 })
    }

    return NextResponse.json({ articles: data || [] })
  } catch (error) {
    console.error('Unexpected error in GET articles:', error)
    return NextResponse.json({
      error: 'Error interno del servidor',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// POST - Crear nuevo artículo
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { titulo, contenido, seccion, multimedia, autor, permiso_padre, estudiantes } = body

    // Validaciones
    if (!titulo?.trim() || !contenido?.trim() || !autor?.trim()) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // Validar estudiantes si permiso_padre es true
    if (permiso_padre && (!estudiantes || estudiantes.length === 0)) {
      return NextResponse.json({ error: 'Debe seleccionar al menos un estudiante cuando requiere permiso de padres' }, { status: 400 })
    }

    const articuloData = {
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      seccion: seccion || 'portafolios',
      multimedia: multimedia || [],
      autor: autor.trim(),
      fecha: new Date().toISOString(),
      permiso_padre: permiso_padre || false
    }

    const { data: articulo, error: articuloError } = await supabaseAdmin
      .from('articulos')
      .insert([articuloData])
      .select()
      .single()

    if (articuloError) {
      console.error('Error creating article:', articuloError)
      return NextResponse.json({ error: 'Error al crear artículo' }, { status: 500 })
    }

    // Si requiere permiso y hay estudiantes, crear relaciones y permisos
    if (permiso_padre && estudiantes && estudiantes.length > 0) {
      console.log('🔐 Artículo requiere permisos, procesando estudiantes:', estudiantes.length)

      // Crear relaciones articulo-estudiante
      const articulosEstudiantesData = estudiantes.map((estudianteId: string) => ({
        articulo_id: articulo.id,
        estudiante_id: estudianteId
      }))

      const { error: relacionError } = await supabaseAdmin
        .from('articulos_estudiantes')
        .insert(articulosEstudiantesData)

      if (relacionError) {
        console.error('❌ Error creating articulos_estudiantes:', relacionError)
        // No fallar completamente, pero loggear el error
      } else {
        console.log('✅ Relaciones artículo-estudiante creadas')
      }

      // Crear permisos para padres
      const permisosData = []
      for (const estudianteId of estudiantes) {
        // Obtener padre del estudiante
        const { data: estudiante, error: estudianteError } = await supabaseAdmin
          .from('estudiantes')
          .select('padre_id, nombre')
          .eq('id', estudianteId)
          .single()

        if (estudianteError) {
          console.error('❌ Error obteniendo estudiante:', estudianteId, estudianteError)
          continue
        }

        if (estudiante?.padre_id) {
          console.log('👨‍👩‍👧‍👦 Creando permiso para estudiante:', estudiante.nombre, 'padre_id:', estudiante.padre_id)
          permisosData.push({
            articulo_id: articulo.id,
            estudiante_id: estudianteId,
            padre_id: estudiante.padre_id,
            estado: 'pendiente',
            fecha_solicitud: new Date().toISOString()
          })
        } else {
          console.warn('⚠️ Estudiante sin padre asignado:', estudiante.nombre)
        }
      }

      console.log('📝 Permisos a crear:', permisosData.length)

      if (permisosData.length > 0) {
        const { error: permisosError } = await supabaseAdmin
          .from('permisos_padres')
          .insert(permisosData)

        if (permisosError) {
          console.error('❌ Error creating permisos_padres:', permisosError)
        } else {
          console.log('✅ Permisos de padres creados, enviando notificaciones...')

          // Enviar notificaciones automáticamente
          try {
            console.log('📤 Enviando notificaciones para artículo:', articulo.id)

            const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
            console.log('📡 URL base:', baseUrl)

            const response = await fetch(`${baseUrl}/api/admin/notificaciones`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ articulo_id: articulo.id }),
              signal: AbortSignal.timeout(30000)
            })

            console.log('📡 Status de respuesta:', response.status)
            
            const responseData = await response.json()
            if (!response.ok) {
              throw new Error(`Error en notificaciones: ${responseData.error || response.statusText}`)
            }

            console.log('✅ Notificaciones enviadas exitosamente:', responseData)
          } catch (error) {
            if (error instanceof Error) {
              if (error.name === 'TimeoutError') {
                console.error('❌ Timeout: La solicitud de notificación tardó más de 30 segundos')
              } else {
                console.error('❌ Error enviando notificaciones:', error.message)
              }
            } else {
              console.error('❌ Error desconocido enviando notificaciones')
            }
            // No fallar la creación del artículo por error en notificaciones
          }
        }
      } else {
        console.warn('⚠️ No se crearon permisos (no hay estudiantes con padres asignados)')
      }
    } else {
      console.log('📄 Artículo no requiere permisos o no tiene estudiantes asignados')
    }

    return NextResponse.json({ article: articulo })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT - Actualizar artículo existente
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, titulo, contenido, seccion, multimedia, autor, permiso_padre, estudiantes } = body

    if (!id) {
      return NextResponse.json({ error: 'ID del artículo requerido' }, { status: 400 })
    }

    // Validaciones
    if (!titulo?.trim() || !contenido?.trim() || !autor?.trim()) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // Validar estudiantes si permiso_padre es true
    if (permiso_padre && (!estudiantes || estudiantes.length === 0)) {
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

    // Si requiere permiso y hay estudiantes, actualizar relaciones y permisos
    if (permiso_padre && estudiantes && estudiantes.length > 0) {
      console.log('🔄 Actualizando permisos para artículo editado:', articulo.id)

      // Eliminar relaciones y permisos existentes
      await supabaseAdmin
        .from('articulos_estudiantes')
        .delete()
        .eq('articulo_id', id)

      await supabaseAdmin
        .from('permisos_padres')
        .delete()
        .eq('articulo_id', id)

      // Crear nuevas relaciones articulo-estudiante
      const articulosEstudiantesData = estudiantes.map((estudianteId: string) => ({
        articulo_id: articulo.id,
        estudiante_id: estudianteId
      }))

      const { error: relacionError } = await supabaseAdmin
        .from('articulos_estudiantes')
        .insert(articulosEstudiantesData)

      if (relacionError) {
        console.error('❌ Error updating articulos_estudiantes:', relacionError)
      } else {
        console.log('✅ Relaciones artículo-estudiante actualizadas')
      }

      // Crear nuevos permisos para padres
      const permisosData = []
      for (const estudianteId of estudiantes) {
        const { data: estudiante, error: estudianteError } = await supabaseAdmin
          .from('estudiantes')
          .select('padre_id, nombre')
          .eq('id', estudianteId)
          .single()

        if (estudianteError) {
          console.error('❌ Error obteniendo estudiante:', estudianteId, estudianteError)
          continue
        }

        if (estudiante?.padre_id) {
          console.log('👨‍👩‍👧‍👦 Creando permiso para estudiante:', estudiante.nombre)
          permisosData.push({
            articulo_id: articulo.id,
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
          console.error('❌ Error creating permisos_padres:', permisosError)
        } else {
          console.log('✅ Permisos de padres creados para artículo editado, enviando notificaciones...')

          // Enviar notificaciones automáticamente
          try {
            console.log('📤 Enviando notificaciones para artículo editado:', articulo.id)

            const notificationUrl = `${process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : 'http://localhost:3000'}/api/admin/notificaciones`
            console.log('📡 URL de notificaciones:', notificationUrl)

            // Crear AbortController para timeout
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 segundos timeout

            const notificationResponse = await fetch(notificationUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ articulo_id: articulo.id }),
              signal: controller.signal
            })

            clearTimeout(timeoutId)
            console.log('📡 Status de respuesta:', notificationResponse.status)

            const notificationResult = await notificationResponse.json()
            console.log('📨 Resultado de notificaciones:', notificationResult)

            if (!notificationResponse.ok) {
              console.error('❌ Error en respuesta de notificaciones:', notificationResult)
            } else {
              console.log('✅ Notificaciones enviadas exitosamente')
            }
          } catch (notificationError) {
            if (notificationError instanceof Error && notificationError.name === 'AbortError') {
              console.error('❌ Timeout enviando notificaciones (30s)')
            } else {
              console.error('❌ Error enviando notificaciones:', notificationError)
            }
          }
        }
      }
    } else {
      // Si ya no requiere permisos, eliminar relaciones y permisos existentes
      await supabaseAdmin
        .from('articulos_estudiantes')
        .delete()
        .eq('articulo_id', id)

      await supabaseAdmin
        .from('permisos_padres')
        .delete()
        .eq('articulo_id', id)

      console.log('🗑️ Permisos eliminados (artículo ya no requiere permisos)')
    }

    return NextResponse.json({ article: articulo })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}