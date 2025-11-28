'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Link from 'next/link'
import OptimizedImage from '@/components/OptimizedImage'
import CanvaEmbed from '@/components/CanvaEmbed'
import dynamic from 'next/dynamic'

// Importar HTMLFlipBook dinámicamente para evitar problemas de SSR
const HTMLFlipBook = dynamic(() => import('react-pageflip'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center min-h-screen">Cargando revista...</div>
})
import { motion } from 'framer-motion'

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[] | null
  autor: string
  fecha: string
}

interface MagazineFlipbookProps {
  articulos: Articulo[]
}

interface PageProps {
  articulo: Articulo
  pageNumber: number
  totalPages: number
  isEven: boolean
  isVisible?: boolean
  onOpenMediaModal?: (media: string, type: 'image' | 'video' | 'canva', title?: string) => void
}

interface CoverPageProps {
  pageNumber: number
  totalPages: number
  isVisible?: boolean
  isBackCover?: boolean
}

interface SectionCoverProps {
  section: string
  pageNumber: number
  totalPages: number
  isVisible?: boolean
}

// Componente para una página individual con virtualización de contenido
function MagazinePage({ articulo, pageNumber, totalPages, isEven, isVisible = true, onOpenMediaModal }: PageProps) {
  const secciones = {
    portafolios: 'Portafolios Estudiantiles',
    experiencias: 'Experiencias Pedagógicas',
    reflexiones: 'Reflexiones Críticas',
    creditos: 'Créditos y Agradecimientos'
  }

  // Si no es visible, mostrar placeholder para virtualización
  if (!isVisible) {
    return (
      <div className={`magazine-page ${isEven ? 'even-page' : 'odd-page'} bg-gray-50 p-8 h-full flex flex-col items-center justify-center`}>
        <div className="text-center">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-6 bg-gray-300 rounded w-1/2 mx-auto mb-6"></div>
            <div className="h-32 bg-gray-300 rounded w-full mb-4"></div>
            <div className="h-3 bg-gray-300 rounded w-2/3 mx-auto"></div>
          </div>
          <p className="text-gray-500 text-sm mt-4">Cargando página...</p>
        </div>
        <div className="absolute bottom-4 right-4 text-xs text-gray-400">
          Página {pageNumber}
        </div>
      </div>
    )
  }

  return (
    <div className={`magazine-page ${isEven ? 'even-page' : 'odd-page'} bg-white p-8 h-full flex flex-col`}>
      {/* Header de página */}
      <div className="page-header mb-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <span className="text-sm font-bold px-3 py-1 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white uppercase tracking-wide rounded-full">
              {secciones[articulo.seccion as keyof typeof secciones] || articulo.seccion}
            </span>
            <h2 className="text-xl font-bold text-gray-900 mt-3 leading-tight">
              {articulo.titulo}
            </h2>
          </div>
          <div className="text-right text-sm text-gray-500">
            <div>Página {pageNumber}</div>
            <div>de {totalPages}</div>
          </div>
        </div>
      </div>

      {/* Contenido principal con scroll si es necesario */}
      <div className="flex-1 overflow-y-auto">
        <div className="prose prose-sm max-w-none text-gray-700 mb-4">
          {articulo.contenido.split('\n').map((paragraph, index) => (
            paragraph.trim() ? (
              <p key={index} className="mb-3 leading-relaxed text-sm">
                {paragraph}
              </p>
            ) : null
          ))}
        </div>

        {/* Multimedia completa - mostrar todos los elementos */}
        {articulo.multimedia && articulo.multimedia.length > 0 && (
          <div className="mt-4 space-y-4">
            {articulo.multimedia.map((media, mediaIndex) => (
              <div key={mediaIndex} className="relative w-full overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-lg">
                {media.includes('<iframe') && media.includes('canva.com') ? (
                  <div className="aspect-video w-full relative">
                    <CanvaEmbed
                      htmlContent={media}
                      title={`${articulo.titulo} - Elemento ${mediaIndex + 1}`}
                      isMobile={false}
                      priority={mediaIndex === 0}
                    />
                    {/* Overlay clickeable para abrir vista ampliada */}
                    <div
                      className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors duration-300 cursor-pointer flex items-center justify-center"
                      onClick={(e) => {
                        e.stopPropagation()
                        onOpenMediaModal?.(media, 'canva', `Contenido interactivo ${mediaIndex + 1} - ${articulo.titulo}`)
                      }}
                    >
                      <div className="opacity-0 hover:opacity-100 transition-opacity duration-300 bg-white/90 rounded-full p-4 shadow-lg">
                        <svg className="w-8 h-8 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                    </div>

                    {/* Badge con número de elemento */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 z-10">
                      <span className="text-white text-sm font-bold">{mediaIndex + 1}</span>
                    </div>
                  </div>
                ) : media.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <div
                    className="relative aspect-video w-full cursor-pointer hover:shadow-lg transition-shadow duration-300"
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpenMediaModal?.(media, 'image', `Imagen ${mediaIndex + 1} del artículo ${articulo.titulo}`)
                    }}
                  >
                    <OptimizedImage
                      src={media}
                      alt={`${articulo.titulo} - Imagen ${mediaIndex + 1}`}
                      fill
                      className="object-cover transform transition-all duration-700 hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      quality={85}
                      priority={mediaIndex === 0}
                    />
                    {/* Overlay con gradiente más sofisticado */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 transition-opacity duration-500" />

                    {/* Overlay para indicar que es clickeable */}
                    <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                      <div className="opacity-0 hover:opacity-100 transition-opacity duration-300 bg-white/90 rounded-full p-3 shadow-lg">
                        <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                    </div>

                    {/* Badge con número de elemento */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-white text-sm font-bold">{mediaIndex + 1}</span>
                    </div>
                  </div>
                ) : media.match(/\.(mp4|webm|ogg)$/i) ? (
                  <div
                    className="relative aspect-video w-full bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center cursor-pointer hover:bg-gray-800 transition-colors duration-300"
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpenMediaModal?.(media, 'video', `Video ${mediaIndex + 1} del artículo ${articulo.titulo}`)
                    }}
                  >
                    <div className="text-center text-white">
                      <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
                        <svg className="w-9 h-9 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold tracking-wide">Video {mediaIndex + 1}</p>
                      <p className="text-xs text-gray-300 mt-2">Haz clic para ver</p>
                    </div>

                    {/* Badge con número de elemento */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-white text-sm font-bold">{mediaIndex + 1}</span>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video w-full flex items-center justify-center bg-gradient-to-br from-gray-100 via-gray-50 to-white">
                    <div className="text-center">
                      <svg className="w-20 h-20 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-sm text-gray-500 font-bold">Contenido académico {mediaIndex + 1}</p>
                    </div>

                    {/* Badge con número de elemento */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-white text-sm font-bold">{mediaIndex + 1}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer de página */}
      <div className="page-footer mt-6 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center text-xs text-gray-500">
          <div>
            <p className="font-medium">{articulo.autor}</p>
            <p>{new Date(articulo.fecha).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}</p>
          </div>
          <div className="text-right">
            <p>Revista Académica Digital</p>
            <p>Colegio San Francisco IED</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Componente para la portada
function CoverPage({ pageNumber, totalPages, isVisible = true, isBackCover = false }: CoverPageProps) {
  if (!isVisible) {
    return (
      <div className="magazine-page bg-gray-50 p-8 h-full flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse">
            <div className="h-32 bg-gray-300 rounded w-32 mx-auto mb-4"></div>
            <div className="h-6 bg-gray-300 rounded w-3/4 mx-auto mb-6"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2 mx-auto"></div>
          </div>
          <p className="text-gray-500 text-sm mt-4">Cargando portada...</p>
        </div>
      </div>
    )
  }

  if (isBackCover) {
    return (
      <div className="magazine-page bg-gradient-to-br from-red-600 via-red-700 to-red-800 p-8 h-full flex flex-col items-center justify-center text-white relative overflow-hidden">
        {/* Elementos decorativos de fondo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full"></div>
          <div className="absolute bottom-10 right-10 w-24 h-24 bg-white rounded-full"></div>
          <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white rounded-full"></div>
        </div>

        <div className="relative z-10 text-center">
          <div className="mb-8">
            <OptimizedImage
              src="/logo.jpeg"
              alt="Logo Colegio San Francisco IED"
              width={120}
              height={120}
              className="mx-auto mb-6 drop-shadow-lg"
            />
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4 font-serif text-white">
            ¡Gracias por leer!
          </h1>

          <div className="w-32 h-1 bg-white mx-auto mb-6 rounded-full"></div>

          <p className="text-xl mb-4 text-red-100">
            Revista Académica Digital
          </p>
          <p className="text-lg mb-8 text-red-100">
            Programa Talentos
          </p>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <p className="text-sm text-red-100 leading-relaxed">
              "La educación es el arma más poderosa que puedes usar para cambiar el mundo."
            </p>
            <p className="text-xs text-white mt-2 font-semibold">
              - Nelson Mandela
            </p>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 text-xs text-red-200">
          Página {pageNumber} de {totalPages}
        </div>
      </div>
    )
  }

  // Portada
  return (
    <div className="magazine-page bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 p-8 h-full flex flex-col items-center justify-center text-white relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-40 h-40 bg-white rounded-full"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-white rounded-full"></div>
        <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-white rounded-full"></div>
        <div className="absolute bottom-1/3 left-1/4 w-16 h-16 bg-white rounded-full"></div>
      </div>

      <div className="relative z-10 text-center">
        <div className="mb-8">
          <OptimizedImage
            src="/logo.jpeg"
            alt="Logo Colegio San Francisco IED"
            width={160}
            height={160}
            className="mx-auto mb-6 drop-shadow-2xl"
          />
        </div>

        <h1 className="text-5xl md:text-6xl font-bold mb-4 font-serif text-white leading-tight">
          Revista
        </h1>
        <h2 className="text-3xl md:text-4xl font-bold mb-6 font-serif text-blue-100">
          Académica Digital
        </h2>

        <div className="w-48 h-1 bg-gradient-to-r from-white to-blue-200 mx-auto mb-8 rounded-full"></div>

        <p className="text-2xl mb-4 text-blue-100 font-semibold">
          Programa Talentos
        </p>
        <p className="text-xl mb-8 text-blue-200">
          Colegio San Francisco IED
        </p>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-2xl">
          <p className="text-lg text-blue-100 leading-relaxed mb-4">
            Descubre las mejores creaciones académicas de nuestros estudiantes
          </p>
          <div className="flex items-center justify-center space-x-2 text-blue-200">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="font-semibold">Portafolios Estudiantiles</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-blue-200 mt-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="font-semibold">Experiencias Pedagógicas</span>
          </div>
          <div className="flex items-center justify-center space-x-2 text-blue-200 mt-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="font-semibold">Reflexiones Críticas</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 right-8 text-xs text-blue-200">
        Página {pageNumber} de {totalPages}
      </div>
    </div>
  )
}

// Componente para carátula de sección
function SectionCover({ section, pageNumber, totalPages, isVisible = true }: SectionCoverProps) {
  const sectionData = {
    'portafolios': {
      title: 'Portafolios',
      subtitle: 'Estudiantiles',
      description: 'Descubre las mejores creaciones académicas de nuestros estudiantes',
      gradient: 'from-purple-600 via-blue-600 to-indigo-700',
      icon: '🎨',
      pattern: 'M0,0 L100,0 L100,100 L0,100 Z'
    },
    'experiencias': {
      title: 'Experiencias',
      subtitle: 'Pedagógicas',
      description: 'Innovación educativa y metodologías transformadoras',
      gradient: 'from-green-600 via-teal-600 to-cyan-700',
      icon: '🚀',
      pattern: 'M0,0 L100,0 L100,100 L0,100 Z'
    },
    'reflexiones': {
      title: 'Reflexiones',
      subtitle: 'Críticas',
      description: 'Pensamiento profundo sobre educación y sociedad',
      gradient: 'from-orange-600 via-red-600 to-pink-700',
      icon: '💭',
      pattern: 'M0,0 L100,0 L100,100 L0,100 Z'
    },
    'creditos': {
      title: 'Créditos y',
      subtitle: 'Agradecimientos',
      description: 'Reconocimiento a quienes hacen posible esta revista',
      gradient: 'from-yellow-600 via-amber-600 to-orange-700',
      icon: '🙏',
      pattern: 'M0,0 L100,0 L100,100 L0,100 Z'
    },
    'galeria': {
      title: 'Galería',
      subtitle: 'Institucional',
      description: 'Momentos que definen nuestra comunidad educativa',
      gradient: 'from-rose-600 via-pink-600 to-purple-700',
      icon: '📸',
      pattern: 'M0,0 L100,0 L100,100 L0,100 Z'
    }
  }

  const data = sectionData[section as keyof typeof sectionData] || sectionData.portafolios

  if (!isVisible) {
    return (
      <div className="magazine-page bg-gray-50 p-8 h-full flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse">
            <div className="h-16 bg-gray-300 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-8 bg-gray-300 rounded w-1/2 mx-auto mb-6"></div>
            <div className="h-4 bg-gray-300 rounded w-2/3 mx-auto"></div>
          </div>
          <p className="text-gray-500 text-sm mt-4">Cargando sección...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`magazine-page bg-gradient-to-br ${data.gradient} p-8 h-full flex flex-col items-center justify-center text-white relative overflow-hidden`}>
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 border-4 border-white rounded-full"></div>
        <div className="absolute bottom-10 right-10 w-24 h-24 border-4 border-white rounded-full"></div>
        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white rounded-full"></div>
        <div className="absolute bottom-1/3 right-1/4 w-20 h-20 border-2 border-white rounded-full"></div>
      </div>

      <div className="relative z-10 text-center max-w-4xl">
        {/* Icono grande */}
        <div className="mb-8">
          <div className="text-8xl mb-6 animate-bounce">{data.icon}</div>
        </div>

        {/* Título principal */}
        <h1 className="text-6xl md:text-7xl font-bold mb-4 font-serif leading-tight">
          {data.title}
        </h1>

        {/* Subtítulo */}
        <h2 className="text-4xl md:text-5xl font-bold mb-8 font-serif text-white/90">
          {data.subtitle}
        </h2>

        {/* Línea decorativa */}
        <div className="w-48 h-1 bg-gradient-to-r from-white to-white/50 mx-auto mb-8 rounded-full"></div>

        {/* Descripción */}
        <p className="text-xl md:text-2xl mb-8 text-white/90 leading-relaxed max-w-2xl mx-auto">
          {data.description}
        </p>

        {/* Elementos decorativos adicionales */}
        <div className="flex justify-center space-x-8 mt-12">
          <div className="w-16 h-16 border-2 border-white/30 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 bg-white/20 rounded-full"></div>
          </div>
          <div className="w-16 h-16 border-2 border-white/30 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 bg-white/20 rounded-full"></div>
          </div>
          <div className="w-16 h-16 border-2 border-white/30 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 bg-white/20 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Número de página */}
      <div className="absolute bottom-8 right-8 text-white/60 text-sm">
        Página {pageNumber} de {totalPages}
      </div>
    </div>
  )
}

// Componente principal del flipbook
export default function MagazineFlipbook({ articulos }: MagazineFlipbookProps) {
  const [currentPage, setCurrentPage] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [mediaModal, setMediaModal] = useState<{
    isOpen: boolean
    media: string
    type: 'image' | 'video' | 'canva'
    title?: string
  }>({ isOpen: false, media: '', type: 'image' })
  const flipBookRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const onFlip = useCallback((e: any) => {
    setCurrentPage(e.data)
  }, [])

  // Funciones para pantalla completa
  const enterFullscreen = useCallback(async () => {
    try {
      if (containerRef.current) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen()
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen()
        } else if ((containerRef.current as any).mozRequestFullScreen) {
          await (containerRef.current as any).mozRequestFullScreen()
        } else if ((containerRef.current as any).msRequestFullscreen) {
          await (containerRef.current as any).msRequestFullscreen()
        }
        setIsFullscreen(true)
      }
    } catch (error) {
      console.error('Error entering fullscreen:', error)
    }
  }, [])

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen()
      } else if ((document as any).mozCancelFullScreen) {
        await (document as any).mozCancelFullScreen()
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen()
      }
      setIsFullscreen(false)
    } catch (error) {
      console.error('Error exiting fullscreen:', error)
    }
  }, [])

  // Funciones para modal de multimedia
  const openMediaModal = useCallback((media: string, type: 'image' | 'video' | 'canva', title?: string) => {
    setMediaModal({ isOpen: true, media, type, title })
  }, [])

  const closeMediaModal = useCallback(() => {
    setMediaModal({ isOpen: false, media: '', type: 'image' })
  }, [])

  // Escuchar cambios en el estado de pantalla completa
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement ||
                     !!(document as any).webkitFullscreenElement ||
                     !!(document as any).mozFullScreenElement ||
                     !!(document as any).msFullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('mozfullscreenchange', handleFullscreenChange)
    document.addEventListener('MSFullscreenChange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
    }
  }, [])

  // Navegación por teclado (bloqueada cuando modal está abierto)
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Si el modal está abierto, solo permitir Escape para cerrarlo
      if (mediaModal.isOpen) {
        if (event.key === 'Escape') {
          closeMediaModal()
        }
        return
      }

      // Navegación normal solo cuando no hay modal abierto
      if (event.key === 'ArrowLeft' && currentPage > 0) {
        if (flipBookRef.current) {
          flipBookRef.current.pageFlip().flipPrev()
        }
      } else if (event.key === 'ArrowRight' && currentPage < articulos.length + 1) {
        if (flipBookRef.current) {
          flipBookRef.current.pageFlip().flipNext()
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [currentPage, articulos.length, mediaModal.isOpen, closeMediaModal])

  // Crear páginas organizadas por secciones
  const VISIBLE_RANGE = 2 // Número de páginas visibles alrededor del actual

  // Definir orden de secciones
  const sectionOrder = ['portafolios', 'experiencias', 'reflexiones', 'creditos', 'galeria']

  // Agrupar artículos por sección
  const articlesBySection = articulos.reduce((acc, articulo) => {
    const section = articulo.seccion
    if (!acc[section]) {
      acc[section] = []
    }
    acc[section].push(articulo)
    return acc
  }, {} as Record<string, typeof articulos>)

  // Calcular total de páginas
  let totalPages = 1 // Portada
  sectionOrder.forEach(sectionKey => {
    const sectionArticles = articlesBySection[sectionKey] || []
    if (sectionArticles.length > 0) {
      totalPages += 1 + sectionArticles.length // Carátula + artículos
    }
  })
  totalPages += 1 // Contraportada

  // Crear páginas
  const pages = []
  let currentPageNumber = 1

  // Portada
  pages.push(
    <div key="cover" className="magazine-page-single">
      <CoverPage
        pageNumber={currentPageNumber}
        totalPages={totalPages}
        isVisible={Math.abs(0 - currentPage) <= VISIBLE_RANGE}
        isBackCover={false}
      />
    </div>
  )
  currentPageNumber++

  // Crear páginas por sección
  sectionOrder.forEach(sectionKey => {
    const sectionArticles = articlesBySection[sectionKey] || []

    if (sectionArticles.length > 0) {
      // Carátula de sección
      pages.push(
        <div key={`section-${sectionKey}`} className="magazine-page-single">
          <SectionCover
            section={sectionKey}
            pageNumber={currentPageNumber}
            totalPages={totalPages}
            isVisible={Math.abs(pages.length - currentPage) <= VISIBLE_RANGE}
          />
        </div>
      )
      currentPageNumber++

      // Artículos de la sección
      sectionArticles.forEach((articulo, index) => {
        const isVisible = Math.abs(pages.length - currentPage) <= VISIBLE_RANGE

        pages.push(
          <div key={`article-${sectionKey}-${index}`} className="magazine-page-single">
            <MagazinePage
              articulo={articulo}
              pageNumber={currentPageNumber}
              totalPages={totalPages}
              isEven={(currentPageNumber - 1) % 2 === 0}
              isVisible={isVisible}
              onOpenMediaModal={openMediaModal}
            />
          </div>
        )
        currentPageNumber++
      })
    }
  })

  // Contraportada
  pages.push(
    <div key="back-cover" className="magazine-page-single">
      <CoverPage
        pageNumber={currentPageNumber}
        totalPages={totalPages}
        isVisible={Math.abs(pages.length - currentPage) <= VISIBLE_RANGE}
        isBackCover={true}
      />
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={`min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 ${isFullscreen ? 'fixed inset-0 z-50 bg-black' : ''}`}
      style={isFullscreen ? { height: '100vh', width: '100vw' } : {}}
    >
      {/* Header */}
      <header className={`sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200 ${isFullscreen ? 'hidden' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="group inline-flex items-center px-4 py-2 text-gray-700 hover:text-red-600 font-medium rounded-full transition-all duration-200 hover:bg-red-50"
            >
              <svg className="w-5 h-5 mr-2 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Volver al Inicio
            </Link>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">Revista Académica Digital</h1>
              <p className="text-sm text-gray-600">Programa Talentos - Colegio San Francisco IED</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={isFullscreen ? exitFullscreen : enterFullscreen}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-2 px-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2"
              >
                {isFullscreen ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Salir</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                    <span>Pantalla Completa</span>
                  </>
                )}
              </button>
              <div className="text-sm font-semibold bg-gradient-to-r from-red-600 to-red-500 text-white px-4 py-2 rounded-full">
                Página {currentPage + 1} de {totalPages}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Botón flotante para salir de fullscreen */}
      {isFullscreen && (
        <div className="fixed top-4 right-4 z-[60]">
          <button
            onClick={exitFullscreen}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-2 px-4 rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center space-x-2 text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Salir</span>
          </button>
        </div>
      )}

      {/* Flipbook Container */}
      <main className="max-w-7xl mx-auto py-8 px-4">
        <div className="flex justify-center">
          <HTMLFlipBook
            ref={flipBookRef}
            width={800}
            height={isFullscreen ? 1000 : 900}
            size="stretch"
            minWidth={400}
            maxWidth={1000}
            minHeight={isFullscreen ? 800 : 700}
            maxHeight={isFullscreen ? 1400 : 1200}
            maxShadowOpacity={0.5}
            showCover={true}
            mobileScrollSupport={true}
            onFlip={onFlip}
            className="magazine-flipbook"
            style={{}}
            startPage={0}
            drawShadow={true}
            flippingTime={1000}
            usePortrait={false}
            startZIndex={0}
            autoSize={true}
            clickEventForward={true}
            useMouseEvents={false}
            swipeDistance={0}
            showPageCorners={false}
            disableFlipByClick={true}
          >
            {pages}
          </HTMLFlipBook>
        </div>

        {/* Controles de navegación principales */}
        <div className="flex justify-center mt-8 space-x-6">
          <button
            onClick={() => {
              if (flipBookRef.current) {
                flipBookRef.current.pageFlip().flipPrev()
              }
            }}
            disabled={currentPage === 0}
            className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white rounded-full font-bold text-lg shadow-lg hover:shadow-2xl disabled:shadow-none disabled:cursor-not-allowed transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
            <div className="relative flex items-center space-x-2">
              <svg className="w-6 h-6 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Anterior</span>
            </div>
          </button>

          <div className="flex items-center space-x-4 bg-white/90 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg">
            <span className="text-sm font-semibold text-gray-600">Página</span>
            <span className="text-lg font-bold text-red-600">{currentPage + 1}</span>
            <span className="text-sm font-semibold text-gray-600">de</span>
            <span className="text-lg font-bold text-red-600">{totalPages}</span>
          </div>

          <button
            onClick={() => {
              if (flipBookRef.current) {
                flipBookRef.current.pageFlip().flipNext()
              }
            }}
            disabled={currentPage >= totalPages - 1}
            className="group relative px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-red-400 disabled:to-red-500 text-white rounded-full font-bold text-lg shadow-lg hover:shadow-2xl disabled:shadow-none disabled:cursor-not-allowed transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-full group-hover:translate-x-0 transition-transform duration-700"></div>
            <div className="relative flex items-center space-x-2">
              <span>Siguiente</span>
              <svg className="w-6 h-6 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>

        {/* Flechas laterales flotantes para navegación rápida */}
        <div className="fixed left-4 top-1/2 transform -translate-y-1/2 z-20">
          <button
            onClick={() => {
              if (flipBookRef.current && currentPage > 0) {
                flipBookRef.current.pageFlip().flipPrev()
              }
            }}
            disabled={currentPage === 0}
            className="group w-14 h-14 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-full shadow-2xl hover:shadow-3xl disabled:shadow-lg disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center"
          >
            <svg className="w-7 h-7 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>

        <div className="fixed right-4 top-1/2 transform -translate-y-1/2 z-20">
          <button
            onClick={() => {
              if (flipBookRef.current && currentPage < totalPages - 1) {
                flipBookRef.current.pageFlip().flipNext()
              }
            }}
            disabled={currentPage >= totalPages - 1}
            className="group w-14 h-14 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-full shadow-2xl hover:shadow-3xl disabled:shadow-lg disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center"
          >
            <svg className="w-7 h-7 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </main>

      {/* Modal para multimedia */}
      {mediaModal.isOpen && (
        <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-5xl max-h-full w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Botón cerrar */}
            <button
              onClick={closeMediaModal}
              className="absolute top-4 right-4 z-10 bg-red-600 hover:bg-red-700 text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300"
              title="Cerrar (Esc)"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Contenido del modal */}
            <div className="p-6">
              {mediaModal.type === 'image' && (
                <div className="relative aspect-video w-full">
                  <OptimizedImage
                    src={mediaModal.media}
                    alt={mediaModal.title || 'Imagen ampliada'}
                    fill
                    className="object-contain"
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    quality={95}
                  />
                </div>
              )}

              {mediaModal.type === 'video' && (
                <div className="relative aspect-video w-full">
                  <video
                    src={mediaModal.media}
                    controls
                    autoPlay
                    className="w-full h-full object-contain"
                    preload="metadata"
                  >
                    Tu navegador no soporta la reproducción de video.
                  </video>
                </div>
              )}

              {mediaModal.type === 'canva' && (
                <div className="relative w-full h-full min-h-[600px]">
                  <div
                    dangerouslySetInnerHTML={{ __html: mediaModal.media }}
                    className="canva-embed-container w-full h-full"
                  />
                </div>
              )}

              {/* Título si existe */}
              {mediaModal.title && (
                <div className="mt-4 text-center">
                  <h3 className="text-lg font-semibold text-gray-800">{mediaModal.title}</h3>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Estilos CSS para el flipbook */}
      <style jsx global>{`
        .magazine-page {
          display: flex;
          flex-direction: column;
          font-family: 'Georgia', serif;
        }

        .magazine-page-single {
          width: 100%;
          height: 100%;
        }

        .magazine-flipbook {
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
          border-radius: 8px;
        }

        .page-header {
          border-bottom: 1px solid #e5e7eb;
        }

        .page-footer {
          margin-top: auto;
        }
      `}</style>
    </div>
  )
}