import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener todas las imágenes de la galería
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('galeria')
      .select('*')
      .order('orden', { ascending: true })

    if (error) {
      console.error('Error fetching gallery images:', error)
      return NextResponse.json({ error: 'Error al obtener imágenes de la galería' }, { status: 500 })
    }

    // Transformar los datos para que coincidan con la interfaz del frontend
    const transformedImages = (data || []).map(img => ({
      id: img.id,
      url: img.url,
      title: img.titulo,
      description: img.descripcion
    }))

    return NextResponse.json({ images: transformedImages })
  } catch (error) {
    console.error('Error fetching gallery images:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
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

    // Obtener el orden máximo actual
    const { data: maxOrderData } = await supabaseAdmin
      .from('galeria')
      .select('orden')
      .order('orden', { ascending: false })
      .limit(1)

    const nextOrder = maxOrderData && maxOrderData.length > 0 ? maxOrderData[0].orden + 1 : 0

    const { data, error } = await supabaseAdmin
      .from('galeria')
      .insert([{
        url: url.trim(),
        titulo: title?.trim() || null,
        descripcion: description?.trim() || null,
        orden: nextOrder
      }])
      .select()
      .single()

    if (error) {
      console.error('Error adding gallery image:', error)
      return NextResponse.json({ error: 'Error al agregar la imagen' }, { status: 500 })
    }

    // Transformar la respuesta para que coincida con la interfaz del frontend
    const transformedImage = {
      id: data.id,
      url: data.url,
      title: data.titulo,
      description: data.descripcion
    }

    return NextResponse.json({ image: transformedImage })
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

    // Actualizar el orden de todas las imágenes
    const updatePromises = images.map((image, index) =>
      supabaseAdmin
        .from('galeria')
        .update({ orden: index })
        .eq('id', image.id)
    )

    const results = await Promise.all(updatePromises)
    const hasError = results.some(result => result.error)

    if (hasError) {
      console.error('Error reordering gallery images')
      return NextResponse.json({ error: 'Error al reordenar las imágenes' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error reordering gallery images:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}