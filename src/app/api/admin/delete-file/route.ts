import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function DELETE(request: NextRequest) {
  try {
    console.log('=== SUPABASE DELETE FILE API CALLED ===')

    const { filePath } = await request.json()

    console.log('File path to delete:', filePath)

    if (!filePath) {
      console.error('Missing filePath')
      return NextResponse.json({ error: 'Ruta del archivo requerida' }, { status: 400 })
    }

    // Eliminar archivo de Supabase Storage
    const { data, error } = await supabaseAdmin.storage
      .from('files')
      .remove([filePath])

    if (error) {
      console.error('Supabase Storage delete error:', error)
      return NextResponse.json({
        error: 'Error al eliminar archivo',
        details: error.message
      }, { status: 500 })
    }

    console.log('Delete successful:', data)

    return NextResponse.json({
      success: true,
      message: 'Archivo eliminado exitosamente',
      data
    })

  } catch (error) {
    console.error('Unexpected error in Supabase delete:', error)
    return NextResponse.json({
      error: 'Error interno del servidor',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}