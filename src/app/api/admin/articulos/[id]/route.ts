import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// PUT - Actualizar artículo
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { titulo, contenido, seccion, multimedia, autor, permiso_padre } = body

    // Validaciones
    if (!titulo?.trim() || !contenido?.trim() || !autor?.trim()) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    const articuloData = {
      titulo: titulo.trim(),
      contenido: contenido.trim(),
      seccion: seccion || 'portafolios',
      multimedia: multimedia || [],
      autor: autor.trim(),
      permiso_padre: permiso_padre || false
    }

    const { data, error } = await supabaseAdmin
      .from('articulos')
      .update(articuloData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating article:', error)
      return NextResponse.json({ error: 'Error al actualizar artículo' }, { status: 500 })
    }

    return NextResponse.json({ article: data })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE - Eliminar artículo
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const { error } = await supabaseAdmin
      .from('articulos')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting article:', error)
      return NextResponse.json({ error: 'Error al eliminar artículo' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Artículo eliminado correctamente' })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}