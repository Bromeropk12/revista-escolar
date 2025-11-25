import { NextRequest, NextResponse } from 'next/server'
import { getGalleryImages, saveGalleryImages, addGalleryImage, updateGalleryImage, deleteGalleryImage, reorderGalleryImages } from '@/lib/gallery'

// GET - Obtener todas las imágenes de la galería
export async function GET() {
  try {
    const images = await getGalleryImages()
    return NextResponse.json({ images })
  } catch (error) {
    console.error('Error fetching gallery images:', error)
    return NextResponse.json({ error: 'Error al obtener imágenes de la galería' }, { status: 500 })
  }
}

// POST - Agregar nueva imagen
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { url, title, description } = body

    if (!url?.trim()) {
      return NextResponse.json({ error: 'La URL de la imagen es obligatoria' }, { status: 400 })
    }

    const newImage = await addGalleryImage({ url: url.trim(), title: title?.trim(), description: description?.trim() })

    if (!newImage) {
      return NextResponse.json({ error: 'Error al agregar la imagen' }, { status: 500 })
    }

    return NextResponse.json({ image: newImage })
  } catch (error) {
    console.error('Error adding gallery image:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT - Reordenar imágenes
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { images } = body

    if (!Array.isArray(images)) {
      return NextResponse.json({ error: 'Se requiere un array de imágenes' }, { status: 400 })
    }

    const success = await reorderGalleryImages(images)
    if (!success) {
      return NextResponse.json({ error: 'Error al reordenar las imágenes' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error reordering gallery images:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}