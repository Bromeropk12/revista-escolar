'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { FadeIn, StaggerContainer } from '@/components/animations'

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
        <StaggerContainer className="bg-white border-2 border-gray-300 shadow-lg overflow-hidden">
          <FadeIn>
            <article className="bg-white">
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

            {/* Multimedia principal */}
            {articulo.multimedia && articulo.multimedia.length > 0 && (
              <FadeIn className="mt-8 mb-12 aspect-video bg-gray-200 relative">
                {articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <div className="relative">
                    <Image
                      src={articulo.multimedia[0]}
                      alt={articulo.titulo}
                      width={1200}
                      height={675}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 75vw, 1200px"
                      className="w-full h-auto object-contain rounded-lg shadow-lg"
                      priority
                      quality={85}
                      placeholder="blur"
                      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDABQODxIPDRQSEBIXFRQdHx4dHRwdHx4dHR0dHR0dHRwdHR0dHR0dHR4dHR0dHR0dHSUlHR0tLS0dHR0tLS0tLS3/2wBDAR0XFyAeIBsgHB8gIi0lHSUtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS3/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                      onError={(e) => {
                        console.error('Error loading image:', articulo.multimedia?.[0])
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none rounded-lg" />
                  </div>
                ) : articulo.multimedia[0].match(/\.(mp4|webm|ogg)$/i) ? (
                  <video
                    src={articulo.multimedia[0]}
                    className="w-full h-full object-contain"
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
              </FadeIn>
            )}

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
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-12 pt-8 border-t-2 border-gray-200"
              >
                <h3 className="text-2xl font-bold text-black mb-6 font-serif">Galería de Imágenes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {articulo.multimedia.slice(1).map((media, index) => (
                    <motion.div 
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="group relative aspect-[4/3] overflow-hidden rounded-lg shadow-md bg-gray-100"
                    >
                      {media.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                        <div className="relative w-full h-full">
                          <Image
                            src={media}
                            alt={`Imagen adicional ${index + 2} del artículo`}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                            quality={75}
                            loading="lazy"
                            onError={(e) => {
                              console.error('Error loading additional image:', media)
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                      ) : media.match(/\.(mp4|webm|ogg)$/i) ? (
                        <div className="relative w-full h-full">
                          <video
                            src={media}
                            className="absolute inset-0 w-full h-full object-cover"
                            controls
                            preload="metadata"
                            onError={(e) => {
                              console.error('Error loading additional video:', media)
                              e.currentTarget.style.display = 'none'
                            }}
                          >
                            <source src={media} type="video/mp4" />
                            Tu navegador no soporta el formato de video.
                          </video>
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <svg className="w-12 h-12 text-white opacity-75" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                            </svg>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-200">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
            </article>
          </FadeIn>
        </StaggerContainer>

        {/* Navegación */}
        <div className="mt-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Link
              href="/"
              className="inline-flex items-center bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 border-2 border-red-600 transition-all duration-200 uppercase tracking-wide"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Explorar Más Artículos
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  )
}