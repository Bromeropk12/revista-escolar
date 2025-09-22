import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    console.log('🧪 Iniciando prueba de sistema de permisos...')

    // 1. Verificar que existan estudiantes
    const { data: estudiantes, error: estudiantesError } = await supabaseAdmin
      .from('estudiantes')
      .select('id, nombre, grado, curso, padre_id')
      .limit(3)

    if (estudiantesError || !estudiantes || estudiantes.length === 0) {
      return NextResponse.json({
        error: 'No hay estudiantes en la base de datos',
        details: estudiantesError?.message
      }, { status: 400 })
    }

    console.log('✅ Estudiantes encontrados:', estudiantes.length)

    // 2. Crear un artículo de prueba
    const articuloData = {
      titulo: 'Artículo de Prueba - Sistema de Permisos',
      contenido: 'Este es un artículo de prueba para verificar el sistema de permisos de padres.',
      seccion: 'portafolios',
      multimedia: [],
      autor: 'Sistema de Prueba',
      fecha: new Date().toISOString(),
      permiso_padre: true
    }

    const { data: articulo, error: articuloError } = await supabaseAdmin
      .from('articulos')
      .insert([articuloData])
      .select()
      .single()

    if (articuloError) {
      console.error('❌ Error creando artículo:', articuloError)
      return NextResponse.json({
        error: 'Error creando artículo de prueba',
        details: articuloError.message
      }, { status: 500 })
    }

    console.log('✅ Artículo creado:', articulo.id)

    // 3. Crear relaciones artículo-estudiantes (primeros 2 estudiantes)
    const estudiantesSeleccionados = estudiantes.slice(0, 2)
    const articulosEstudiantesData = estudiantesSeleccionados.map((est: any) => ({
      articulo_id: articulo.id,
      estudiante_id: est.id
    }))

    const { error: relacionError } = await supabaseAdmin
      .from('articulos_estudiantes')
      .insert(articulosEstudiantesData)

    if (relacionError) {
      console.error('❌ Error creando relaciones:', relacionError)
    } else {
      console.log('✅ Relaciones artículo-estudiantes creadas')
    }

    // 4. Crear permisos para padres
    const permisosData = []
    for (const estudiante of estudiantesSeleccionados) {
      if (estudiante.padre_id) {
        permisosData.push({
          articulo_id: articulo.id,
          estudiante_id: estudiante.id,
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
        console.error('❌ Error creando permisos:', permisosError)
        return NextResponse.json({
          error: 'Error creando permisos',
          details: permisosError.message
        }, { status: 500 })
      }

      console.log('✅ Permisos creados:', permisosData.length)

      // 5. Enviar notificaciones
      console.log('📤 Enviando notificaciones...')
      const notificationResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/admin/notificaciones`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ articulo_id: articulo.id })
      })

      const notificationResult = await notificationResponse.json()
      console.log('📨 Resultado de notificaciones:', notificationResult)

      return NextResponse.json({
        message: 'Prueba completada',
        articulo: {
          id: articulo.id,
          titulo: articulo.titulo
        },
        estudiantes: estudiantesSeleccionados.map((est: any) => ({
          nombre: est.nombre,
          grado: est.grado,
          curso: est.curso,
          padre_id: est.padre_id
        })),
        permisos_creados: permisosData.length,
        notificaciones: notificationResult
      })
    } else {
      return NextResponse.json({
        error: 'No se pudieron crear permisos - estudiantes sin padres asociados'
      }, { status: 400 })
    }

  } catch (error) {
    console.error('❌ Error en prueba de permisos:', error)
    return NextResponse.json({
      error: 'Error interno del servidor',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}