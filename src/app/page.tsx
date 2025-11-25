'use client'

import { useState, lazy, Suspense, useMemo, memo, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { FadeIn, StaggerContainer, HoverEffect, ArticleSkeletonGrid } from '@/components/animations'
import AdminHeader from '@/components/AdminHeader'
import { motion, AnimatePresence } from 'framer-motion'
import { AiOutlineInstagram, AiOutlineTwitter } from 'react-icons/ai'
import { SiTiktok } from 'react-icons/si'
import { useArticles, useArticlesStats } from '@/hooks/useArticles'
import { Articulo } from '@/types/articulos'
import Pagination from '@/components/Pagination'

// Lazy load heavy components
const VideoHero = lazy(() => import('@/components/VideoHero'))
const GallerySection = lazy(() => import('@/components/GallerySection'))
const SearchSection = lazy(() => import('@/components/SearchSection'))
const ArticlesGrid = lazy(() => import('@/components/ArticlesGrid'))

const HomePage = memo(function HomePage() {
   const [selectedSeccion, setSelectedSeccion] = useState('todas')
   const [currentPage, setCurrentPage] = useState(1)
   const [isMenuOpen, setIsMenuOpen] = useState(false)
   const [isMobile, setIsMobile] = useState(false)
   const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
   const pageSize = 12

   // Detectar dispositivo móvil y preferencias de animación
   useEffect(() => {
      const checkMobile = () => {
         setIsMobile(window.innerWidth < 768)
      }

      const checkReducedMotion = () => {
         setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      }

      checkMobile()
      checkReducedMotion()

      window.addEventListener('resize', checkMobile)
      window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', checkReducedMotion)

      return () => {
         window.removeEventListener('resize', checkMobile)
         window.matchMedia('(prefers-reduced-motion: reduce)').removeEventListener('change', checkReducedMotion)
      }
   }, [])

  // Usar React Query para obtener artículos con paginación
  const { data, isLoading: loading, error } = useArticles(selectedSeccion, currentPage, pageSize)

  // Extraer datos de la respuesta paginada
  const articulos = data?.articles || []
  const totalCount = data?.totalCount || 0
  const totalPages = data?.totalPages || 1

  // Usar React Query para estadísticas
  const { data: stats } = useArticlesStats()

  const secciones = useMemo(() => [
    { value: 'todas', label: 'Todas las Secciones' },
    { value: 'portafolios', label: 'Portafolios Académicos' },
    { value: 'experiencias', label: 'Experiencias Pedagógicas' },
    { value: 'reflexiones', label: 'Reflexiones Críticas' },
    { value: 'creditos', label: 'Créditos y Reconocimientos' }
  ], [])

  // Memoizar estadísticas calculadas usando datos de React Query
  const statsData = useMemo(() => [
    { icon: '📚', number: stats?.total || totalCount, label: 'Artículos' },
    { icon: '👥', number: stats?.authors || new Set(articulos.map((a: Articulo) => a.autor)).size, label: 'Autores' },
    { icon: '📅', number: stats?.months || new Set(articulos.map((a: Articulo) => new Date(a.fecha).getMonth())).size, label: 'Meses' },
    { icon: '⭐', number: '4.9', label: 'Calificación' }
  ], [stats, articulos, totalCount])

  // Memoizar datos de la galería
  const galleryData = useMemo(() => [
    {
      src: '/hero/hero1.jpg',
      title: 'Instalaciones Modernas',
      description: 'Espacios diseñados para fomentar la innovación y el pensamiento crítico',
      icon: '🏢'
    },
    {
      src: '/hero/hero2.jpg',
      title: 'Aprendizaje Activo',
      description: 'Estudiantes comprometidos en experiencias pedagógicas transformadoras',
      icon: '📚'
    },
    {
      src: '/hero/hero3.jpg',
      title: 'Creatividad en Acción',
      description: 'Eventos culturales que celebran el talento artístico de nuestra comunidad',
      icon: '🎭'
    }
  ], [])

  // Memoizar datos de secciones para filtros
  const sectionFilters = useMemo(() => [
    {
      value: 'todas',
      label: 'Todas las Secciones',
      icon: '📚',
      description: 'Acceso completo al contenido académico',
      gradient: 'from-slate-600 to-slate-800',
      bgColor: 'bg-gradient-to-br from-slate-50 to-gray-50'
    },
    {
      value: 'portafolios',
      label: 'Portafolios Académicos',
      icon: '🎯',
      description: 'Trabajos y proyectos estudiantiles destacados',
      gradient: 'from-blue-600 to-blue-800',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100'
    },
    {
      value: 'experiencias',
      label: 'Experiencias Pedagógicas',
      icon: '🔬',
      description: 'Metodologías y prácticas educativas innovadoras',
      gradient: 'from-green-600 to-green-800',
      bgColor: 'bg-gradient-to-br from-green-50 to-green-100'
    },
    {
      value: 'reflexiones',
      label: 'Reflexiones Críticas',
      icon: '💡',
      description: 'Análisis y pensamiento crítico sobre educación',
      gradient: 'from-amber-600 to-orange-800',
      bgColor: 'bg-gradient-to-br from-amber-50 to-orange-100'
    },
    {
      value: 'creditos',
      label: 'Créditos y Reconocimientos',
      icon: '🏅',
      description: 'Agradecimientos y reconocimientos institucionales',
      gradient: 'from-purple-600 to-purple-800',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100'
    }
  ], [])

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        {/* Header skeleton durante carga */}
        <FadeIn>
          <header className="bg-white border-b-4 border-black shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center py-4">
                <div className="flex items-center space-x-8">
                  <div className="bg-gray-300 p-3 rounded-lg w-24 h-24 animate-pulse"></div>
                  <div className="border-l-2 border-gray-300 pl-8 space-y-2">
                    <div className="bg-gray-300 h-8 w-64 animate-pulse rounded"></div>
                    <div className="bg-gray-300 h-6 w-48 animate-pulse rounded"></div>
                    <div className="bg-gray-300 h-4 w-32 animate-pulse rounded"></div>
                  </div>
                </div>
                <div className="bg-gray-300 px-6 py-3 rounded w-32 h-12 animate-pulse"></div>
              </div>
            </div>
          </header>
        </FadeIn>

        <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
          {/* Hero skeleton */}
          <FadeIn delay={0.2}>
            <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white mb-16 rounded-2xl overflow-hidden">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center space-y-8">
                  <div className="bg-gray-300 h-32 w-32 mx-auto rounded-full animate-pulse"></div>
                  <div className="space-y-4">
                    <div className="bg-gray-300 h-16 w-96 mx-auto animate-pulse rounded"></div>
                    <div className="bg-gray-300 h-12 w-64 mx-auto animate-pulse rounded"></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-gray-700 p-6 rounded-lg space-y-4 animate-pulse">
                        <div className="bg-gray-300 h-8 w-8 rounded"></div>
                        <div className="bg-gray-300 h-6 w-24 rounded"></div>
                        <div className="bg-gray-300 h-4 w-full rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>

          {/* Search skeleton */}
          <FadeIn delay={0.4}>
            <div className="mb-12 text-center">
              <div className="max-w-lg mx-auto mb-8">
                <div className="bg-gray-300 h-16 w-full rounded-lg animate-pulse"></div>
              </div>
              <div className="bg-gray-300 h-8 w-64 mx-auto mb-6 animate-pulse rounded"></div>
              <div className="flex flex-wrap justify-center gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-gray-300 h-12 w-32 animate-pulse rounded"></div>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Articles skeleton */}
          <ArticleSkeletonGrid />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header Optimizado para Móvil */}
      <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 0.1}>
        <header className="border-b-4 border-black shadow-xl sticky top-0 z-50 backdrop-blur-sm bg-white/95">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
            <div className="flex justify-between items-center py-3 sm:py-4 md:py-6">
              {/* Logo y Título Optimizado */}
              <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 0.2} direction="left">
                <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4 lg:space-x-8">
                  <HoverEffect>
                    <div className="bg-white p-1.5 sm:p-2 md:p-2.5 lg:p-3 rounded-lg sm:rounded-xl shadow-md md:shadow-lg border-2 border-gray-200 hover:border-red-300 transition-colors">
                      <Image
                        src="/logo.jpeg"
                        alt="Logo Colegio San Francisco IED"
                        width={96}
                        height={96}
                        priority
                        className="h-10 w-auto sm:h-12 md:h-14 lg:h-16 xl:h-20 object-contain"
                      />
                    </div>
                  </HoverEffect>
                  <div className="border-l-2 border-gray-300 pl-2 sm:pl-3 md:pl-4 lg:pl-8 min-w-0 flex-1">
                    <motion.h1
                      className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-black font-serif leading-tight truncate"
                      whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.02 } : {}}
                      transition={{ duration: 0.2 }}
                    >
                      Revista Académica
                    </motion.h1>
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 font-medium truncate">
                      Programa Talentos • Colegio San Francisco IED
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500 font-medium hidden sm:block">
                      {new Date().toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </FadeIn>

              {/* Navegación Desktop y Móvil Optimizada */}
              <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4">
                {/* Botón Admin / Perfil Admin - Desktop */}
                <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 0.3} direction="right" className="hidden md:block">
                  <AdminHeader />
                </FadeIn>

                {/* Menú Hamburguesa Optimizado - Móvil */}
                <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 0.4} className="md:hidden">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="p-3 rounded-lg bg-gray-100 hover:bg-gray-200 active:bg-gray-300 transition-colors touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label="Menú de navegación"
                    aria-expanded={isMenuOpen}
                  >
                    <motion.div
                      animate={isMenuOpen ? "open" : "closed"}
                      className="w-6 h-6 relative"
                    >
                      <motion.span
                        variants={{
                          closed: { rotate: 0, y: 0 },
                          open: { rotate: 45, y: 8 }
                        }}
                        className="absolute top-0 left-0 w-6 h-0.5 bg-black block transform origin-center"
                      />
                      <motion.span
                        variants={{
                          closed: { opacity: 1 },
                          open: { opacity: 0 }
                        }}
                        className="absolute top-2 left-0 w-6 h-0.5 bg-black block"
                      />
                      <motion.span
                        variants={{
                          closed: { rotate: 0, y: 0 },
                          open: { rotate: -45, y: -8 }
                        }}
                        className="absolute top-4 left-0 w-6 h-0.5 bg-black block transform origin-center"
                      />
                    </motion.div>
                  </button>
                </FadeIn>
              </div>
            </div>

            {/* Menú Móvil Expandido Optimizado */}
            <motion.div
              initial={false}
              animate={isMenuOpen ? "open" : "closed"}
              variants={{
                open: { opacity: 1, height: "auto", marginTop: 12, y: 0 },
                closed: { opacity: 0, height: 0, marginTop: 0, y: -10 }
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="md:hidden overflow-hidden"
            >
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 shadow-lg">
                <AdminHeader />
              </div>
            </motion.div>
          </div>
        </header>
      </FadeIn>

      <main className="max-w-7xl mx-auto py-4 sm:py-6 md:py-8 lg:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
        {/* Hero Section Optimizado para Móvil */}
        <Suspense fallback={
          <div className={`relative mb-8 sm:mb-12 md:mb-16 lg:mb-20 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl md:shadow-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-black animate-pulse ${isMobile ? 'min-h-[60vh]' : 'h-[85vh] md:h-[95vh]'}`}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-white text-lg sm:text-xl md:text-2xl px-4 text-center">Cargando...</div>
            </div>
          </div>
        }>
          <VideoHero />
        </Suspense>

        {/* Galería Institucional Optimizada */}
        <Suspense fallback={
          <div className="mb-8 sm:mb-12 md:mb-16 lg:mb-20">
            <div className="text-center mb-6 sm:mb-8 md:mb-12">
              <div className="h-8 sm:h-10 md:h-12 bg-gray-300 rounded animate-pulse mx-auto w-64 sm:w-80 md:w-96 mb-2 sm:mb-3 md:mb-4"></div>
              <div className="h-4 sm:h-5 md:h-6 bg-gray-300 rounded animate-pulse mx-auto w-48 sm:w-56 md:w-64"></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="aspect-[4/3] bg-gray-300 rounded-xl sm:rounded-2xl md:rounded-3xl animate-pulse"></div>
              ))}
            </div>
          </div>
        }>
          <GallerySection />
        </Suspense>

        {/* Búsqueda y Filtros Optimizados */}
        <Suspense fallback={
          <div className="mb-8 sm:mb-10 md:mb-12">
            <div className="text-center mb-6 sm:mb-8">
              <div className="max-w-lg mx-auto">
                <div className="h-12 sm:h-14 md:h-16 bg-gray-300 rounded-lg animate-pulse"></div>
              </div>
            </div>
            <div className="text-center mb-8 sm:mb-10 md:mb-12">
              <div className="h-8 sm:h-10 md:h-12 bg-gray-300 rounded animate-pulse mx-auto w-72 sm:w-80 md:w-96 mb-3 sm:mb-4"></div>
              <div className="h-4 sm:h-5 md:h-6 bg-gray-300 rounded animate-pulse mx-auto w-48 sm:w-56 md:w-64 mb-6 sm:mb-8"></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-6 max-w-6xl mx-auto">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-24 sm:h-28 md:h-32 bg-gray-300 rounded-xl sm:rounded-2xl md:rounded-3xl animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        }>
          <SearchSection
            selectedSeccion={selectedSeccion}
            onSeccionChange={setSelectedSeccion}
          />
        </Suspense>

        {/* Artículos Optimizados */}
        <Suspense fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <motion.div
                key={i}
                className="bg-white rounded-xl sm:rounded-2xl md:rounded-3xl shadow-lg md:shadow-xl overflow-hidden border border-gray-100"
                initial={isMobile || prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={isMobile || prefersReducedMotion ? { duration: 0.1 } : { duration: 0.4, delay: i * 0.05 }}
              >
                <div className="aspect-[16/10] bg-gray-300 animate-pulse"></div>
                <div className="p-4 sm:p-6 md:p-8 space-y-3 sm:space-y-4">
                  <div className="h-3 sm:h-4 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-5 sm:h-6 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-3 sm:h-4 bg-gray-300 rounded animate-pulse w-3/4"></div>
                  <div className="flex justify-between items-center pt-3 sm:pt-4">
                    <div className="w-8 sm:w-10 h-8 sm:h-10 bg-gray-300 rounded-full animate-pulse"></div>
                    <div className="h-8 sm:h-10 bg-gray-300 rounded-xl sm:rounded-2xl animate-pulse w-20 sm:w-24"></div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        }>
          <ArticlesGrid articulos={articulos} loading={loading} />
        </Suspense>

        {/* Paginación */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 sm:px-6 py-4 rounded-xl mb-6 sm:mb-8 mx-3 sm:mx-0">
            <div className="flex items-center space-x-3">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="font-semibold text-sm sm:text-base">Error al cargar artículos</p>
                <p className="text-sm text-red-600 mt-1">{error.message || 'Error desconocido'}</p>
              </div>
            </div>
          </div>
        )}

        {totalCount === 0 && !error && (
          <motion.div
            className="text-center py-12 sm:py-16"
            initial={isMobile || prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={isMobile || prefersReducedMotion ? { duration: 0.1 } : { duration: 0.6 }}
          >
            <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 p-8 sm:p-10 md:p-12 max-w-lg mx-auto rounded-2xl sm:rounded-3xl shadow-lg md:shadow-xl">
              <motion.div
                animate={isMobile || prefersReducedMotion ? {} : { scale: [1, 1.05, 1] }}
                transition={isMobile || prefersReducedMotion ? {} : { duration: 2, repeat: Infinity }}
              >
                <svg className="w-16 sm:w-20 h-16 sm:h-20 text-gray-400 mx-auto mb-4 sm:mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </motion.div>
              <p className="text-gray-700 text-lg sm:text-xl font-medium">
                No hay artículos disponibles en esta sección.
              </p>
              <motion.p
                className="text-gray-500 mt-3 sm:mt-4 text-sm sm:text-base"
                animate={isMobile || prefersReducedMotion ? {} : { opacity: [0.5, 1, 0.5] }}
                transition={isMobile || prefersReducedMotion ? {} : { duration: 2, repeat: Infinity }}
              >
                ¡Explora otras secciones para descubrir más contenido!
              </motion.p>
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer Optimizado para Móvil */}
      <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 1.0}>
        <footer className="bg-gradient-to-br from-black via-gray-900 to-black text-white mt-12 sm:mt-16 md:mt-20 border-t-4 border-red-600 relative overflow-hidden">
          {/* Elementos decorativos optimizados */}
          {!isMobile && !prefersReducedMotion && (
            <div className="absolute inset-0 opacity-10">
              <motion.div
                className="absolute top-20 left-20 w-40 h-40 border-2 border-red-500/30 rounded-full"
                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute bottom-20 right-20 w-32 h-32 border-2 border-white/20 rounded-full"
                animate={{ rotate: -360, scale: [1, 1.3, 1] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border border-red-400/20 rounded-full"
                animate={{ rotate: 360, scale: [1, 1.5, 1] }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              />
            </div>
          )}

          <div className="relative max-w-7xl mx-auto py-12 sm:py-16 md:py-20 px-3 sm:px-4 md:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 md:gap-12">
              {/* Logo y Nombre optimizado */}
              <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 1.1}>
                <motion.div
                  className="text-center sm:text-left"
                  whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.02 } : {}}
                  transition={{ duration: 0.2 }}
                >
                  <HoverEffect>
                    <div className="bg-white p-1.5 sm:p-2 rounded-lg sm:rounded-xl inline-block mb-4 sm:mb-6">
                      <Image
                        src="/logo.jpeg"
                        alt="Logo Colegio San Francisco IED"
                        width={64}
                        height={64}
                        className="h-16 sm:h-20 w-auto object-contain"
                      />
                    </div>
                  </HoverEffect>
                  <motion.h3
                    className="text-2xl sm:text-3xl font-bold font-serif mb-2 sm:mb-3"
                    style={{ color: 'rgb(122, 134, 208)' }}
                    whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.05 } : {}}
                    transition={{ duration: 0.2 }}
                  >
                    Programa Talentos
                  </motion.h3>
                  <p className="text-gray-300 text-lg sm:text-xl">Colegio San Francisco IED</p>
                  <p className="text-gray-400 text-xs sm:text-sm mt-1 sm:mt-2">Formando líderes del mañana</p>
                </motion.div>
              </FadeIn>

              {/* Descripción optimizada */}
              <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 1.2}>
                <motion.div
                  className="text-center"
                  initial={isMobile || prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={isMobile || prefersReducedMotion ? {} : { duration: 0.6, delay: 1.2 }}
                >
                  <h4 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 font-serif">Revista Académica Digital</h4>
                  <p className="text-gray-300 leading-relaxed text-base sm:text-lg mb-4 sm:mb-6 px-2">
                    Plataforma dedicada a visibilizar los logros y experiencias pedagógicas
                    de estudiantes con talentos excepcionales.
                  </p>
                  <motion.div
                    className="flex justify-center"
                    whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.05 } : {}}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="bg-gradient-to-r from-red-600 to-red-700 px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl">
                      <span className="text-white font-bold text-sm sm:text-base">✨ Innovación Educativa</span>
                    </div>
                  </motion.div>
                </motion.div>
              </FadeIn>

              {/* Valores optimizados */}
              <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 1.3}>
                <motion.div
                  className="text-center sm:text-right"
                  initial={isMobile || prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={isMobile || prefersReducedMotion ? {} : { duration: 0.6, delay: 1.3 }}
                >
                  <h4 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 font-serif">Nuestros Valores</h4>
                  <div className="space-y-3 sm:space-y-4">
                    {[
                      { icon: "🎨", text: "Creatividad", color: "text-pink-400" },
                      { icon: "🚀", text: "Innovación", color: "text-blue-400" },
                      { icon: "🏆", text: "Excelencia", color: "text-yellow-400" },
                      { icon: "🤝", text: "Colaboración", color: "text-green-400" }
                    ].map((valor, index) => (
                      <motion.div
                        key={valor.text}
                        className="flex items-center justify-center sm:justify-end group"
                        initial={isMobile || prefersReducedMotion ? {} : { opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={isMobile || prefersReducedMotion ? {} : { duration: 0.5, delay: 1.4 + index * 0.1 }}
                        whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.05, x: -5 } : {}}
                      >
                        <motion.div
                          className={`w-3 sm:w-4 h-3 sm:h-4 bg-red-600 rounded-full mr-2 sm:mr-3 group-hover:scale-125 ${valor.color}`}
                          animate={isMobile || prefersReducedMotion ? {} : { scale: [1, 1.2, 1] }}
                          transition={isMobile || prefersReducedMotion ? {} : { duration: 2, repeat: Infinity, delay: index * 0.5 }}
                        />
                        <span className="text-gray-300 text-base sm:text-lg group-hover:text-white transition-colors">
                          {valor.text}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </FadeIn>

              {/* Redes Sociales optimizadas */}
              <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 1.4}>
                <motion.div
                  className="text-center"
                  initial={isMobile || prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={isMobile || prefersReducedMotion ? {} : { duration: 0.6, delay: 1.4 }}
                >
                  <h4 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 font-serif">Síguenos</h4>
                  <div className="flex justify-center space-x-3 sm:space-x-4">
                    {[
                      {
                        icon: AiOutlineInstagram,
                        label: 'Instagram',
                        href: 'https://instagram.com/colegio_san_francisco_ied',
                        color: 'hover:text-pink-400',
                        bgColor: 'bg-pink-500/20'
                      },
                      {
                        icon: AiOutlineTwitter,
                        label: 'X (Twitter)',
                        href: 'https://twitter.com/colegio_sf_ied',
                        color: 'hover:text-blue-400',
                        bgColor: 'bg-blue-500/20'
                      },
                      {
                        icon: SiTiktok,
                        label: 'TikTok',
                        href: 'https://tiktok.com/@colegio_san_francisco_ied',
                        color: 'hover:text-black',
                        bgColor: 'bg-gray-500/20'
                      }
                    ].map((social, index) => (
                      <HoverEffect key={social.label}>
                        <motion.a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-gray-300 ${social.color} transition-all duration-300 p-3 sm:p-4 rounded-xl sm:rounded-2xl ${social.bgColor} hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/30 touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center`}
                          whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.1, y: -3, rotate: [0, -5, 5, 0] } : {}}
                          whileTap={{ scale: 0.95 }}
                          initial={isMobile || prefersReducedMotion ? {} : { opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={isMobile || prefersReducedMotion ? {} : { duration: 0.5, delay: 1.5 + index * 0.1 }}
                          aria-label={social.label}
                        >
                          <social.icon className="w-6 sm:w-7 h-6 sm:h-7" />
                        </motion.a>
                      </HoverEffect>
                    ))}
                  </div>
                  <motion.p
                    className="text-gray-400 text-xs sm:text-sm mt-4 sm:mt-6"
                    animate={isMobile || prefersReducedMotion ? {} : { opacity: [0.7, 1, 0.7] }}
                    transition={isMobile || prefersReducedMotion ? {} : { duration: 3, repeat: Infinity }}
                  >
                    Conecta con nuestra comunidad
                  </motion.p>
                </motion.div>
              </FadeIn>
            </div>

            {/* Línea divisoria optimizada */}
            <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 1.5}>
              <motion.div
                className="border-t border-gray-700 mt-12 sm:mt-16 pt-6 sm:pt-8"
                initial={isMobile || prefersReducedMotion ? {} : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={isMobile || prefersReducedMotion ? {} : { duration: 0.8, delay: 1.5 }}
              >
                <div className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
                  <motion.p
                    className="text-gray-400 text-xs sm:text-sm text-center sm:text-left"
                    whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.02 } : {}}
                    transition={{ duration: 0.2 }}
                  >
                    &copy; {new Date().getFullYear()} Colegio San Francisco IED. Todos los derechos reservados.
                  </motion.p>
                  <motion.p
                    className="text-gray-400 text-xs sm:text-sm text-center sm:text-right"
                    whileHover={!isMobile && !prefersReducedMotion ? { scale: 1.02 } : {}}
                    transition={{ duration: 0.2 }}
                  >
                    Revista Académica Digital - Programa Talentos Hecho con ❤️ By BRIANN ROMERO
                  </motion.p>
                </div>
              </motion.div>
            </FadeIn>
          </div>
        </footer>
      </FadeIn>
    </div>
  )
})

export default HomePage
