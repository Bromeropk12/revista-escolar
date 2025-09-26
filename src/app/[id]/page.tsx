import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import ArticuloDetalleClient from './ArticuloDetalleClient'

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[] | null
  autor: string
  fecha: string
}

// Función para obtener datos en el servidor
async function getArticulo(id: string): Promise<Articulo> {
  const { data, error } = await supabase
    .from('articulos')
    .select('*')
    .eq('id', id)
    .eq('permiso_padre', false)
    .single()

  if (error || !data) {
    notFound()
  }

  return data
}

// Generar metadata dinámica para SEO
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  try {
    const { id } = await params
    const articulo = await getArticulo(id)

    const secciones = {
      portafolios: 'Portafolios Estudiantiles',
      experiencias: 'Experiencias Pedagógicas',
      reflexiones: 'Reflexiones Críticas',
      creditos: 'Créditos y Agradecimientos'
    }

    return {
      title: `${articulo.titulo} | Revista Académica Digital`,
      description: articulo.contenido.substring(0, 160) + '...',
      keywords: [
        'revista académica',
        'educación',
        'estudiantes',
        'talentos',
        'colegio san francisco',
        articulo.seccion,
        articulo.autor
      ],
      authors: [{ name: articulo.autor }],
      openGraph: {
        title: articulo.titulo,
        description: articulo.contenido.substring(0, 160) + '...',
        type: 'article',
        publishedTime: articulo.fecha,
        authors: [articulo.autor],
        section: secciones[articulo.seccion as keyof typeof secciones] || articulo.seccion,
        tags: [articulo.seccion, articulo.autor],
      },
      twitter: {
        card: 'summary_large_image',
        title: articulo.titulo,
        description: articulo.contenido.substring(0, 160) + '...',
      },
    }
  } catch {
    return {
      title: 'Artículo no encontrado | Revista Académica Digital',
      description: 'El artículo solicitado no fue encontrado.',
    }
  }
}

export default async function ArticuloDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const articulo = await getArticulo(id)

  return <ArticuloDetalleClient articulo={articulo} />
}