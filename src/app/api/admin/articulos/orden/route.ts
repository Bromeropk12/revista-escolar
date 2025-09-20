import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { createSupabaseAdmin } from '@/lib/supabase'

export async function PUT(request: NextRequest) {
  try {
    const { articulos } = await request.json()

    if (!Array.isArray(articulos)) {
      return NextResponse.json(
        { error: 'Se requiere un array de artículos' },
        { status: 400 }
      )
    }

    // Usar admin client para actualizar
    const supabaseAdmin = createSupabaseAdmin()

    // Actualizar el orden de cada artículo
    const updates = articulos.map((articulo: { id: string; orden: number }, index: number) => ({
      id: articulo.id,
      orden: index + 1 // Orden empezando desde 1
    }))

    for (const update of updates) {
      const { error } = await supabaseAdmin
        .from('articulos')
        .update({ orden: update.orden })
        .eq('id', update.id)

      if (error) {
        console.error('Error updating article order:', error)
        return NextResponse.json(
          { error: 'Error al actualizar el orden de los artículos' },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Orden de artículos actualizado correctamente'
    })

  } catch (error) {
    console.error('Error updating article order:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const { data: articulos, error } = await supabase
      .from('articulos')
      .select('id, titulo, autor, orden, seccion, fecha')
      .eq('permiso_padre', false)
      .order('orden', { ascending: true, nullsFirst: false })
      .order('fecha', { ascending: true })

    if (error) {
      console.error('Error fetching articles:', error)
      return NextResponse.json(
        { error: 'Error al obtener los artículos' },
        { status: 500 }
      )
    }

    return NextResponse.json({ articulos: articulos || [] })

  } catch (error) {
    console.error('Error fetching articles:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}