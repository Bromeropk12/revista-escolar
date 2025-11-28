import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import MagazineFlipbook from './MagazineFlipbook'

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[] | null
  autor: string
  fecha: string
}

// Función para obtener todos los artículos para la revista
async function getArticulos(): Promise<Articulo[]> {
  const { data, error } = await supabase
    .from('articulos')
    .select('*')
    .eq('permiso_padre', false)
    .order('orden', { ascending: true, nullsFirst: false })
    .order('fecha', { ascending: true })

  if (error) {
    console.error('Error fetching articles:', error)
    notFound()
  }

  return data || []
}

export default async function MagazinePage() {
  const articulos = await getArticulos()

  if (articulos.length === 0) {
    notFound()
  }

  return <MagazineFlipbook articulos={articulos} />
}