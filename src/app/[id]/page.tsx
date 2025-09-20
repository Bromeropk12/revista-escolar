'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[]
  autor: string
  fecha: string
}

export default function ArticuloDetallePage() {
  const params = useParams()
  const router = useRouter()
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
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="text-white text-xl">Cargando artículo...</div>
      </div>
    )
  }

  if (error || !articulo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <p className="font-bold">Error</p>
            <p>{error || 'Artículo no encontrado'}</p>
          </div>
          <Link
            href="/"
            className="bg-white text-gray-800 px-6 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors"
          >
            ← Volver al inicio
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-xl border-b-4 border-yellow-400">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Link
            href="/"
            className="inline-flex items-center text-gray-600 hover:text-gray-800 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver al inicio
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-8 px-4">
        <article className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Multimedia principal */}
          {articulo.multimedia.length > 0 && (
            <div className="aspect-video bg-gray-200">
              {articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                <img
                  src={articulo.multimedia[0]}
                  alt={articulo.titulo}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error('Error loading image:', articulo.multimedia[0])
                    e.currentTarget.style.display = 'none'
                  }}
                />
              ) : articulo.multimedia[0].match(/\.(mp4|webm|ogg)$/i) ? (
                <video
                  src={articulo.multimedia[0]}
                  className="w-full h-full object-cover"
                  controls
                  onError={(e) => {
                    console.error('Error loading video:', articulo.multimedia[0])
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
            {/* Metadatos */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-bold">
                {secciones[articulo.seccion as keyof typeof secciones] || articulo.seccion}
              </span>
              <span className="text-gray-500">
                {new Date(articulo.fecha).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>

            {/* Título */}
            <h1 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">
              {articulo.titulo}
            </h1>

            {/* Autor */}
            <div className="flex items-center mb-8">
              <div className="bg-gradient-to-r from-green-400 to-blue-500 p-3 rounded-full mr-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Autor</p>
                <p className="font-semibold text-gray-900">{articulo.autor}</p>
              </div>
            </div>

            {/* Contenido */}
            <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
              {articulo.contenido.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-4">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Galería multimedia adicional */}
            {articulo.multimedia.length > 1 && (
              <div className="mt-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Multimedia adicional</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {articulo.multimedia.slice(1).map((media, index) => (
                    <div key={index} className="bg-gray-100 rounded-lg overflow-hidden">
                      {media.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                        <img
                          src={media}
                          alt={`Multimedia ${index + 2}`}
                          className="w-full h-48 object-cover"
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
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            Explorar más artículos
          </Link>
        </div>
      </main>
    </div>
  )
}