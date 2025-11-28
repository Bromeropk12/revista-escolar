'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Link from 'next/link'
import OptimizedImage from '@/components/OptimizedImage'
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
}

// Componente para una página individual con virtualización de contenido
function MagazinePage({ articulo, pageNumber, totalPages, isEven, isVisible = true }: PageProps) {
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

        {/* Multimedia virtualizada - mostrar primera imagen válida */}
        {articulo.multimedia && articulo.multimedia.length > 0 && (() => {
          const primeraImagen = articulo.multimedia.find(url =>
            url && typeof url === 'string' && url.match(/\.(jpg|jpeg|png|gif|webp)$/i)
          )
          return primeraImagen ? (
            <div className="mt-4">
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-gray-100">
                <OptimizedImage
                  src={primeraImagen}
                  alt={`Imagen del artículo ${articulo.titulo}`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  quality={80}
                />
              </div>
              {articulo.multimedia.length > 1 && (
                <p className="text-xs text-gray-500 mt-2">
                  +{articulo.multimedia.length - 1} elementos multimedia más
                </p>
              )}
            </div>
          ) : null
        })()}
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

// Componente principal del flipbook
export default function MagazineFlipbook({ articulos }: MagazineFlipbookProps) {
  const [currentPage, setCurrentPage] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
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

  // Navegación por teclado
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && currentPage > 0) {
        if (flipBookRef.current) {
          flipBookRef.current.pageFlip().flipPrev()
        }
      } else if (event.key === 'ArrowRight' && currentPage < articulos.length - 1) {
        if (flipBookRef.current) {
          flipBookRef.current.pageFlip().flipNext()
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [currentPage, articulos.length])

  // Crear una página por artículo
  const pages = []
  const VISIBLE_RANGE = 2 // Número de páginas visibles alrededor del actual

  for (let i = 0; i < articulos.length; i++) {
    const isVisible = Math.abs(i - currentPage) <= VISIBLE_RANGE

    pages.push(
      <div key={i} className="magazine-page-single">
        <MagazinePage
          articulo={articulos[i]}
          pageNumber={i + 1}
          totalPages={articulos.length}
          isEven={i % 2 === 0}
          isVisible={isVisible}
        />
      </div>
    )
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200">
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
                Página {currentPage + 1} de {pages.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Flipbook Container */}
      <main className="max-w-7xl mx-auto py-8 px-4">
        <div className="flex justify-center">
          <HTMLFlipBook
            ref={flipBookRef}
            width={800}
            height={900}
            size="stretch"
            minWidth={400}
            maxWidth={1000}
            minHeight={700}
            maxHeight={1200}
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
            useMouseEvents={true}
            swipeDistance={30}
            showPageCorners={true}
            disableFlipByClick={false}
          >
            {pages}
          </HTMLFlipBook>
        </div>

        {/* Controles de navegación */}
        <div className="flex justify-center mt-8 space-x-4">
          <button
            onClick={() => {
              if (flipBookRef.current) {
                flipBookRef.current.pageFlip().flipPrev()
              }
            }}
            disabled={currentPage === 0}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
          >
            ← Anterior
          </button>
          <button
            onClick={() => {
              if (flipBookRef.current) {
                flipBookRef.current.pageFlip().flipNext()
              }
            }}
            disabled={currentPage >= pages.length - 1}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg font-medium transition-colors"
          >
            Siguiente →
          </button>
        </div>
      </main>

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