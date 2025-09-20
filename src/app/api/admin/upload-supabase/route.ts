import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(request: NextRequest) {
  try {
    console.log('=== SUPABASE UPLOAD API CALLED ===')
    const formData = await request.formData()
    const file = formData.get('file') as File
    const basePath = formData.get('basePath') as string

    console.log('File received:', file?.name, 'Size:', file?.size, 'Type:', file?.type)
    console.log('Base path:', basePath)

    if (!file || !basePath) {
      console.error('Missing file or basePath')
      return NextResponse.json({ error: 'Archivo y ruta base requeridos' }, { status: 400 })
    }

    // Generar nombre único
    const timestamp = Date.now()
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const fileName = `${timestamp}-${sanitizedName}`
    const fullPath = `${basePath}/${fileName}`

    console.log('Uploading to Supabase Storage path:', fullPath)

    // Convertir File a ArrayBuffer
    const arrayBuffer = await file.arrayBuffer()
    const fileBuffer = Buffer.from(arrayBuffer)

    // Subir a Supabase Storage
    const { data, error } = await supabaseAdmin.storage
      .from('revista-media') // Bucket que crearemos
      .upload(fullPath, fileBuffer, {
        contentType: file.type,
        upsert: false
      })

    if (error) {
      console.error('Supabase Storage upload error:', error)
      return NextResponse.json({
        error: 'Error al subir archivo',
        details: error.message
      }, { status: 500 })
    }

    console.log('Upload successful:', data)

    // Obtener URL pública
    const { data: urlData } = supabaseAdmin.storage
      .from('revista-media')
      .getPublicUrl(fullPath)

    console.log('Public URL:', urlData.publicUrl)

    return NextResponse.json({
      url: urlData.publicUrl,
      path: fullPath,
      name: fileName
    })

  } catch (error) {
    console.error('Unexpected error in Supabase upload:', error)
    return NextResponse.json({
      error: 'Error interno del servidor',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}