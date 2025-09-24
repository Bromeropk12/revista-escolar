import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from('articulos')
      .select('id, titulo, orden')
      .order('orden', { ascending: true })

    if (error) {
      console.error('Error fetching articles order:', error)
      return NextResponse.json(
        { error: 'Error al obtener orden de artículos' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      articulos: data
    })

  } catch (error) {
    console.error('Articles order fetch error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { articulos } = body

    if (!articulos || !Array.isArray(articulos)) {
      return NextResponse.json(
        { error: 'Lista de artículos requerida' },
        { status: 400 }
      )
    }

    // Actualizar el orden de cada artículo
    const updates = articulos.map((articulo: any, index: number) =>
      supabaseAdmin
        .from('articulos')
        .update({ orden: index + 1 })
        .eq('id', articulo.id)
    )

    const results = await Promise.all(updates)

    // Verificar si alguna actualización falló
    const hasError = results.some(result => result.error)

    if (hasError) {
      console.error('Error updating articles order:', results)
      return NextResponse.json(
        { error: 'Error al actualizar orden de artículos' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Orden de artículos actualizado correctamente'
    })

  } catch (error) {
    console.error('Articles order update error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}