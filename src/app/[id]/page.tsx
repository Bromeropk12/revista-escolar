'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Image from 'next/image'

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[] | null
  autor: string
  fecha: string
}

export default function ArticuloDetallePage() {
  const params = useParams()
  const [articulo, setArticulo] = useState<Articulo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (params.id) {
      fetchArticulo(params.id as string)
    }
  }, [params.id])

  const fetchArticulo = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('articulos')
        .select('*')
        .eq('id', id)
        .eq('permiso_padre', false)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          setError('Artículo no encontrado')
        } else {
          setError('Error al cargar el artículo')
        }
        console.error('Error fetching articulo:', error)
      } else {
        setArticulo(data)
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      setError('Ocurrió un error inesperado')
    } finally {
      setLoading(false)
    }
  }

  const secciones = {
    portafolios: 'Portafolios Estudiantiles',
    experiencias: 'Experiencias Pedagógicas',
    reflexiones: 'Reflexiones Críticas',
    creditos: 'Créditos y Agradecimientos'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg font-medium">Cargando artículo...</p>
        </div>
      </div>
    )
  }

  if (error || !articulo) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="bg-red-50 border-2 border-red-600 text-red-700 px-6 py-4 font-bold mb-6">
            <p className="text-lg">Error al cargar el artículo</p>
            <p>{error || 'Artículo no encontrado'}</p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center bg-black hover:bg-gray-800 text-white font-bold py-3 px-6 border-2 border-black transition-all duration-200"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver a la Revista
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header - Estilo Periódico */}
      <header className="bg-white border-b-4 border-black shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center text-gray-600 hover:text-gray-800 font-medium"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Volver a la Revista
            </Link>
            <div className="text-sm text-gray-500">
              Revista Académica Digital
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-8 px-4">
        <article className="bg-white border-2 border-gray-300 shadow-lg overflow-hidden">
          {/* Multimedia principal */}
          {articulo.multimedia && articulo.multimedia.length > 0 && (
            <div className="aspect-video bg-gray-200">
              {articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                <Image
                  src={articulo.multimedia[0]}
                  alt={articulo.titulo}
                  fill
                  className="object-cover"
                  unoptimized
                  onError={(e) => {
                    console.error('Error loading image:', articulo.multimedia?.[0])
                    e.currentTarget.style.display = 'none'
                  }}
                />
              ) : articulo.multimedia[0].match(/\.(mp4|webm|ogg)$/i) ? (
                <video
                  src={articulo.multimedia[0]}
                  className="w-full h-full object-cover"
                  controls
                  onError={(e) => {
                    console.error('Error loading video:', articulo.multimedia?.[0])
                    e.currentTarget.style.display = 'none'
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-300">
                  <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              )}
            </div>
          )}

          <div className="p-8">
            {/* Categoría y Fecha */}
            <div className="flex flex-wrap items-center justify-between mb-6 pb-4 border-b-2 border-gray-200">
              <span
                className="text-sm font-bold px-4 py-2 border-2 text-white uppercase tracking-wide"
                style={{ backgroundColor: 'rgb(122, 134, 208)', borderColor: 'rgb(122, 134, 208)' }}
              >
                {secciones[articulo.seccion as keyof typeof secciones] || articulo.seccion}
              </span>
              <span className="text-gray-600 font-medium">
                {new Date(articulo.fecha).toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>

            {/* Título */}
            <h1 className="text-4xl font-bold text-black mb-6 leading-tight font-serif">
              {articulo.titulo}
            </h1>

            {/* Autor */}
            <div className="flex items-center mb-8 p-4 bg-gray-50 border-l-4 border-red-600">
              <div className="flex-shrink-0 mr-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-bold">Autor</p>
                <p className="text-lg font-semibold text-black">{articulo.autor}</p>
              </div>
            </div>

            {/* Contenido */}
            <div className="text-gray-800 leading-relaxed text-lg">
              {articulo.contenido.split('\n').map((paragraph, index) => (
                paragraph.trim() ? (
                  <p key={index} className="mb-6 text-justify">
                    {paragraph}
                  </p>
                ) : null
              ))}
            </div>

            {/* Galería multimedia adicional */}
            {articulo.multimedia && articulo.multimedia.length > 1 && (
              <div className="mt-12 pt-8 border-t-2 border-gray-200">
                <h3 className="text-2xl font-bold text-black mb-6 font-serif">Multimedia del Artículo</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {articulo.multimedia.slice(1).map((media, index) => (
                    <div key={index} className="bg-gray-50 border-2 border-gray-200 overflow-hidden">
                      {media.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                        <Image
                          src={media}
                          alt={`Multimedia ${index + 2}`}
                          width={400}
                          height={192}
                          className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
                          unoptimized
                          onError={(e) => {
                            console.error('Error loading additional image:', media)
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : media.match(/\.(mp4|webm|ogg)$/i) ? (
                        <video
                          src={media}
                          className="w-full h-48 object-cover"
                          controls
                          onError={(e) => {
                            console.error('Error loading additional video:', media)
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : (
                        <div className="w-full h-48 flex items-center justify-center bg-gray-200">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Navegación */}
        <div className="mt-12 text-center">
          <Link
            href="/"
            className="inline-flex items-center bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 border-2 border-red-600 transition-all duration-200 uppercase tracking-wide"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Explorar Más Artículos
          </Link>
        </div>
      </main>
    </div>
  )
}