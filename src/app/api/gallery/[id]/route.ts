import { NextRequest, NextResponse } from 'next/server'
import { updateGalleryImage, deleteGalleryImage } from '@/lib/gallery'

// PUT - Actualizar imagen específica
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { url, title, description } = body

    if (!url?.trim()) {
      return NextResponse.json({ error: 'La URL de la imagen es obligatoria' }, { status: 400 })
    }

    const success = await updateGalleryImage(id, {
      url: url.trim(),
      title: title?.trim(),
      description: description?.trim()
    })

    if (!success) {
      return NextResponse.json({ error: 'Error al actualizar la imagen' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating gallery image:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE - Eliminar imagen específica
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const success = await deleteGalleryImage(id)

    if (!success) {
      return NextResponse.json({ error: 'Error al eliminar la imagen' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting gallery image:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}