import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Verificar que las variables de entorno estén definidas
if (!supabaseUrl) throw new Error('NEXT_PUBLIC_SUPABASE_URL is required')
if (!supabaseAnonKey) throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is required')

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const createSupabaseAdmin = () => {
  if (!supabaseServiceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required')
  }
  return createClient(supabaseUrl, supabaseServiceRoleKey)
}

/**
 * Extrae el path del archivo desde una URL pública de Supabase Storage
 * @param publicUrl URL pública del archivo
 * @returns Path relativo dentro del bucket o null si no es una URL válida
 */
export const extractFilePathFromUrl = (publicUrl: string): string | null => {
  try {
    // Las URLs públicas siguen el patrón: https://[project-ref].supabase.co/storage/v1/object/public/files/[path]
    const url = new URL(publicUrl)
    const pathParts = url.pathname.split('/storage/v1/object/public/files/')

    if (pathParts.length === 2 && pathParts[1]) {
      return pathParts[1]
    }

    return null
  } catch (error) {
    console.error('Error extracting file path from URL:', error)
    return null
  }
}

/**
 * Elimina archivos del Storage de Supabase
 * @param filePaths Array de paths de archivos a eliminar
 * @returns Promise que resuelve cuando se completa la eliminación
 */
export const deleteFilesFromStorage = async (filePaths: string[]): Promise<void> => {
  if (!filePaths.length) return

  const supabaseAdmin = createSupabaseAdmin()

  try {
    console.log('Deleting files from Supabase Storage:', filePaths)

    const { data, error } = await supabaseAdmin.storage
      .from('files')
      .remove(filePaths)

    if (error) {
      console.error('Error deleting files from storage:', error)
      throw error
    }

    console.log('Successfully deleted files:', data)
  } catch (error) {
    console.error('Failed to delete files from storage:', error)
    throw error
  }
}

export default supabase