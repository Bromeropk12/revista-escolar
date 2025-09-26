import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { extractFilePathFromUrl, deleteFilesFromStorage } from '@/lib/supabase'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

/**
 * POST - Limpiar archivos no utilizados del Storage de Supabase
 * Compara los archivos en el storage con los archivos referenciados en la base de datos
 * y elimina aquellos que ya no se usan
 */
export async function POST(request: NextRequest) {
  try {
    console.log('=== CLEANUP STORAGE API CALLED ===')

    // 1. Obtener todos los archivos del bucket 'files'
    console.log('Listing all files in storage...')
    const { data: storageFiles, error: listError } = await supabaseAdmin.storage
      .from('files')
      .list('', {
        limit: 1000, // Ajustar según necesidad
        sortBy: { column: 'name', order: 'asc' }
      })

    if (listError) {
      console.error('Error listing storage files:', listError)
      return NextResponse.json({
        error: 'Error al listar archivos del storage',
        details: listError.message
      }, { status: 500 })
    }

    if (!storageFiles || storageFiles.length === 0) {
      return NextResponse.json({
        message: 'No hay archivos en el storage',
        deletedCount: 0
      })
    }

    console.log(`Found ${storageFiles.length} files in storage`)

    // 2. Obtener todas las URLs multimedia de todos los artículos
    console.log('Fetching all multimedia URLs from database...')
    const { data: articulos, error: dbError } = await supabaseAdmin
      .from('articulos')
      .select('multimedia')
      .not('multimedia', 'is', null)

    if (dbError) {
      console.error('Error fetching articles:', dbError)
      return NextResponse.json({
        error: 'Error al obtener artículos de la base de datos',
        details: dbError.message
      }, { status: 500 })
    }

    // 3. Extraer todos los paths de archivos referenciados
    const referencedPaths = new Set<string>()

    if (articulos) {
      for (const articulo of articulos) {
        if (articulo.multimedia && Array.isArray(articulo.multimedia)) {
          for (const url of articulo.multimedia) {
            if (typeof url === 'string') {
              const path = extractFilePathFromUrl(url)
              if (path) {
                referencedPaths.add(path)
              }
            }
          }
        }
      }
    }

    console.log(`Found ${referencedPaths.size} referenced file paths in database`)

    // 4. Identificar archivos no utilizados
    const storagePaths = storageFiles.map(file => file.name)
    const unusedFiles = storagePaths.filter(path => !referencedPaths.has(path))

    console.log(`Found ${unusedFiles.length} unused files to delete`)

    if (unusedFiles.length === 0) {
      return NextResponse.json({
        message: 'No hay archivos no utilizados para eliminar',
        totalFiles: storageFiles.length,
        referencedFiles: referencedPaths.size,
        deletedCount: 0
      })
    }

    // 5. Eliminar archivos no utilizados
    try {
      console.log('Deleting unused files:', unusedFiles)
      await deleteFilesFromStorage(unusedFiles)

      return NextResponse.json({
        message: `Se eliminaron ${unusedFiles.length} archivos no utilizados`,
        totalFiles: storageFiles.length,
        referencedFiles: referencedPaths.size,
        deletedCount: unusedFiles.length,
        deletedFiles: unusedFiles
      })
    } catch (deleteError) {
      console.error('Error deleting unused files:', deleteError)
      return NextResponse.json({
        error: 'Error al eliminar archivos no utilizados',
        details: deleteError instanceof Error ? deleteError.message : 'Unknown error',
        unusedFiles: unusedFiles
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Unexpected error in cleanup storage:', error)
    return NextResponse.json({
      error: 'Error interno del servidor',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}