import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// GET - Obtener todos los artículos
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('articulos')
      .select('*')
      .order('fecha', { ascending: false })

    if (error) {
      console.error('Error fetching articles:', error)
      return NextResponse.json({ error: 'Error al obtener artículos' }, { status: 500 })
    }

    return NextResponse.json({ articles: data })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST - Crear nuevo artículo
export async function POST(request: NextRequest) {
  try {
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
      fecha: new Date().toISOString(),
      permiso_padre: permiso_padre || false
    }

    const { data, error } = await supabaseAdmin
      .from('articulos')
      .insert([articuloData])
      .select()
      .single()

    if (error) {
      console.error('Error creating article:', error)
      return NextResponse.json({ error: 'Error al crear artículo' }, { status: 500 })
    }

    return NextResponse.json({ article: data })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}