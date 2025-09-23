'use client'

import { useState, useEffect, lazy, Suspense, useMemo, useCallback, memo } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Image from 'next/image'
import { Articulo } from '@/types/articulos'
import { FadeIn, StaggerContainer, HoverEffect, ArticleSkeletonGrid } from '@/components/animations'
import { motion, AnimatePresence } from 'framer-motion'
import { AiOutlineInstagram, AiOutlineTwitter } from 'react-icons/ai'
import { SiTiktok } from 'react-icons/si'

// Lazy load heavy components
const VideoHero = lazy(() => import('@/components/VideoHero'))
const GallerySection = lazy(() => import('@/components/GallerySection'))
const SearchSection = lazy(() => import('@/components/SearchSection'))
const ArticlesGrid = lazy(() => import('@/components/ArticlesGrid'))

const HomePage = memo(function HomePage() {
   const [articulos, setArticulos] = useState<Articulo[]>([])
   const [filteredArticulos, setFilteredArticulos] = useState<Articulo[]>([])
   const [loading, setLoading] = useState(true)
   const [selectedSeccion, setSelectedSeccion] = useState('todas')
   const [searchTerm, setSearchTerm] = useState('')
   const [error, setError] = useState<string | null>(null)
   const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    fetchArticulos()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    filterArticulos()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articulos, selectedSeccion, searchTerm])

  const fetchArticulos = useCallback(async () => {
    try {
      let query = supabase
        .from('articulos')
        .select('*')
        .eq('permiso_padre', false) // Solo artículos con permiso aprobado
        .order('fecha', { ascending: false })

      if (selectedSeccion !== 'todas') {
        query = query.eq('seccion', selectedSeccion)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching articulos:', error)
        setError('Error al cargar los artículos. Intente recargar la página.')
        setArticulos([])
      } else {
        setArticulos(data || [])
        setError(null)
      }
    } catch (error) {
      console.error('Unexpected error fetching articles:', error)
      setArticulos([])
    } finally {
      setLoading(false)
    }
  }, [selectedSeccion])

  const filterArticulos = useCallback(() => {
    let filtered = articulos

    // Filtrar por sección
    if (selectedSeccion !== 'todas') {
      filtered = filtered.filter(articulo => articulo.seccion === selectedSeccion)
    }

    // Filtrar por término de búsqueda
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(articulo =>
        articulo.titulo.toLowerCase().includes(term) ||
        articulo.contenido.toLowerCase().includes(term) ||
        articulo.autor.toLowerCase().includes(term)
      )
    }

    setFilteredArticulos(filtered)
  }, [articulos, selectedSeccion, searchTerm])

  useEffect(() => {
    fetchArticulos()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSeccion])

  const secciones = useMemo(() => [
    { value: 'todas', label: 'Todas las Secciones' },
    { value: 'portafolios', label: 'Portafolios Académicos' },
    { value: 'experiencias', label: 'Experiencias Pedagógicas' },
    { value: 'reflexiones', label: 'Reflexiones Críticas' },
    { value: 'creditos', label: 'Créditos y Reconocimientos' }
  ], [])

  // Memoizar estadísticas calculadas
  const statsData = useMemo(() => [
    { icon: '📚', number: filteredArticulos.length, label: 'Artículos' },
    { icon: '👥', number: new Set(filteredArticulos.map(a => a.autor)).size, label: 'Autores' },
    { icon: '📅', number: new Set(filteredArticulos.map(a => new Date(a.fecha).getMonth())).size, label: 'Meses' },
    { icon: '⭐', number: '4.9', label: 'Calificación' }
  ], [filteredArticulos])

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
      {/* Header Moderno con Animaciones */}
      <FadeIn delay={0.1}>
        <header className="bg-white border-b-4 border-black shadow-xl sticky top-0 z-50 backdrop-blur-sm bg-white/95">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              {/* Logo y Título con Animación */}
              <FadeIn delay={0.2} direction="left">
                <div className="flex items-center space-x-4 md:space-x-8">
                  <HoverEffect>
                    <div className="bg-white p-2 md:p-3 rounded-xl shadow-lg border-2 border-gray-200 hover:border-red-300 transition-colors">
                      <Image
                        src="/logo.jpeg"
                        alt="Logo Colegio San Francisco IED"
                        width={128}
                        height={128}
                        priority
                        className="h-16 w-auto md:h-24 object-contain"
                      />
                    </div>
                  </HoverEffect>
                  <div className="border-l-2 border-gray-300 pl-4 md:pl-8">
                    <motion.h1
                      className="text-3xl md:text-5xl font-bold text-black font-serif leading-tight"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      Revista Académica
                    </motion.h1>
                    <p className="text-lg md:text-xl text-gray-600 font-medium">
                      Programa Talentos • Colegio San Francisco IED
                    </p>
                    <p className="text-sm text-gray-500 font-medium">
                      {new Date().toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </FadeIn>

              {/* Navegación Desktop y Móvil */}
              <div className="flex items-center space-x-4">
                {/* Botón Admin - Desktop */}
                <FadeIn delay={0.3} direction="right" className="hidden md:block">
                  <HoverEffect>
                    <Link
                      href="/admin/login"
                      className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-lg text-sm font-bold shadow-lg transition-all duration-300 flex items-center space-x-2 border-2 border-black hover:border-red-600"
                    >
                      <motion.svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        whileHover={{ rotate: 90 }}
                        transition={{ duration: 0.3 }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </motion.svg>
                      <span>Panel Admin</span>
                    </Link>
                  </HoverEffect>
                </FadeIn>

                {/* Menú Hamburguesa - Móvil */}
                <FadeIn delay={0.4} className="md:hidden">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                    aria-label="Menú"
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

            {/* Menú Móvil Expandido */}
            <motion.div
              initial={false}
              animate={isMenuOpen ? "open" : "closed"}
              variants={{
                open: { opacity: 1, height: "auto", marginTop: 16 },
                closed: { opacity: 0, height: 0, marginTop: 0 }
              }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden"
            >
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <HoverEffect>
                  <Link
                    href="/admin/login"
                    className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 w-full justify-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Panel Admin</span>
                  </Link>
                </HoverEffect>
              </div>
            </motion.div>
          </div>
        </header>
      </FadeIn>

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        {/* Hero Section con Video de Fondo */}
        <Suspense fallback={
          <div className="relative h-[85vh] md:h-[95vh] mb-20 rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-black animate-pulse">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-white text-2xl">Cargando...</div>
            </div>
          </div>
        }>
          <VideoHero />
        </Suspense>

        {/* Galería Institucional */}
        <Suspense fallback={
          <div className="mb-20">
            <div className="text-center mb-12">
              <div className="h-12 bg-gray-300 rounded animate-pulse mx-auto w-96 mb-4"></div>
              <div className="h-6 bg-gray-300 rounded animate-pulse mx-auto w-64"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="aspect-[4/3] bg-gray-300 rounded-3xl animate-pulse"></div>
              ))}
            </div>
          </div>
        }>
          <GallerySection />
        </Suspense>

        {/* Búsqueda y Filtros */}
        <Suspense fallback={
          <div className="mb-12">
            <div className="text-center mb-8">
              <div className="max-w-lg mx-auto">
                <div className="h-16 bg-gray-300 rounded-lg animate-pulse"></div>
              </div>
            </div>
            <div className="text-center mb-12">
              <div className="h-12 bg-gray-300 rounded animate-pulse mx-auto w-96 mb-4"></div>
              <div className="h-6 bg-gray-300 rounded animate-pulse mx-auto w-64 mb-8"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-32 bg-gray-300 rounded-3xl animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        }>
          <SearchSection
            searchTerm={searchTerm}
            selectedSeccion={selectedSeccion}
            onSearchChange={setSearchTerm}
            onSeccionChange={setSelectedSeccion}
          />
        </Suspense>

        {/* Artículos */}
        <Suspense fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <motion.div
                key={i}
                className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <div className="aspect-[16/10] bg-gray-300 animate-pulse"></div>
                <div className="p-8 space-y-4">
                  <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-6 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-300 rounded animate-pulse w-3/4"></div>
                  <div className="flex justify-between items-center pt-4">
                    <div className="w-10 h-10 bg-gray-300 rounded-full animate-pulse"></div>
                    <div className="h-10 bg-gray-300 rounded-2xl animate-pulse w-24"></div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        }>
          <ArticlesGrid articulos={filteredArticulos} loading={loading} />
        </Suspense>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-8">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {filteredArticulos.length === 0 && !error && (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 p-12 max-w-lg mx-auto rounded-3xl shadow-xl">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <svg className="w-20 h-20 text-gray-400 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </motion.div>
              <p className="text-gray-700 text-xl font-medium">
                {searchTerm ? 'No se encontraron artículos que coincidan con tu búsqueda.' : 'No hay artículos disponibles en esta sección.'}
              </p>
              <motion.p
                className="text-gray-500 mt-4"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ¡Explora otras secciones para descubrir más contenido!
              </motion.p>
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer Moderno con Animaciones */}
      <FadeIn delay={1.0}>
        <footer className="bg-gradient-to-br from-black via-gray-900 to-black text-white mt-20 border-t-4 border-red-600 relative overflow-hidden">
          {/* Elementos decorativos animados */}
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

          <div className="relative max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
              {/* Logo y Nombre con animación */}
              <FadeIn delay={1.1}>
                <motion.div
                  className="text-center md:text-left"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <HoverEffect>
                    <Image
                      src="/logo.jpeg"
                      alt="Logo Colegio San Francisco IED"
                      width={80}
                      height={80}
                      className="h-20 w-auto mx-auto md:mx-0 mb-6 object-contain filter brightness-0 invert"
                    />
                  </HoverEffect>
                  <motion.h3
                    className="text-3xl font-bold font-serif mb-3"
                    style={{ color: 'rgb(122, 134, 208)' }}
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    Programa Talentos
                  </motion.h3>
                  <p className="text-gray-300 text-xl">Colegio San Francisco IED</p>
                  <p className="text-gray-400 text-sm mt-2">Formando líderes del mañana</p>
                </motion.div>
              </FadeIn>

              {/* Descripción con animación */}
              <FadeIn delay={1.2}>
                <motion.div
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.2 }}
                >
                  <h4 className="text-2xl font-bold mb-6 font-serif">Revista Académica Digital</h4>
                  <p className="text-gray-300 leading-relaxed text-lg mb-6">
                    Plataforma dedicada a visibilizar los logros y experiencias pedagógicas
                    de estudiantes con talentos excepcionales.
                  </p>
                  <motion.div
                    className="flex justify-center"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-3 rounded-2xl">
                      <span className="text-white font-bold">✨ Innovación Educativa</span>
                    </div>
                  </motion.div>
                </motion.div>
              </FadeIn>

              {/* Valores con animación */}
              <FadeIn delay={1.3}>
                <motion.div
                  className="text-center md:text-right"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.3 }}
                >
                  <h4 className="text-2xl font-bold mb-6 font-serif">Nuestros Valores</h4>
                  <div className="space-y-4">
                    {[
                      { icon: "🎨", text: "Creatividad", color: "text-pink-400" },
                      { icon: "🚀", text: "Innovación", color: "text-blue-400" },
                      { icon: "🏆", text: "Excelencia", color: "text-yellow-400" },
                      { icon: "🤝", text: "Colaboración", color: "text-green-400" }
                    ].map((valor, index) => (
                      <motion.div
                        key={valor.text}
                        className="flex items-center justify-center md:justify-end group"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 1.4 + index * 0.1 }}
                        whileHover={{ scale: 1.05, x: -5 }}
                      >
                        <motion.div
                          className={`w-4 h-4 bg-red-600 rounded-full mr-3 group-hover:scale-125 ${valor.color}`}
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                        />
                        <span className="text-gray-300 text-lg group-hover:text-white transition-colors">
                          {valor.text}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </FadeIn>

              {/* Redes Sociales con animación */}
              <FadeIn delay={1.4}>
                <motion.div
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.4 }}
                >
                  <h4 className="text-2xl font-bold mb-6 font-serif">Síguenos</h4>
                  <div className="flex justify-center space-x-4">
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
                          className={`text-gray-300 ${social.color} transition-all duration-300 p-4 rounded-2xl ${social.bgColor} hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/30`}
                          whileHover={{ scale: 1.1, y: -3, rotate: [0, -5, 5, 0] }}
                          whileTap={{ scale: 0.95 }}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.5, delay: 1.5 + index * 0.1 }}
                          aria-label={social.label}
                        >
                          <social.icon className="w-7 h-7" />
                        </motion.a>
                      </HoverEffect>
                    ))}
                  </div>
                  <motion.p
                    className="text-gray-400 text-sm mt-6"
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    Conecta con nuestra comunidad
                  </motion.p>
                </motion.div>
              </FadeIn>
            </div>

            {/* Línea divisoria con animación */}
            <FadeIn delay={1.5}>
              <motion.div
                className="border-t border-gray-700 mt-16 pt-8"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 1.5 }}
              >
                <div className="flex flex-col md:flex-row justify-between items-center">
                  <motion.p
                    className="text-gray-400 text-sm"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    &copy; {new Date().getFullYear()} Colegio San Francisco IED. Todos los derechos reservados.
                  </motion.p>
                  <motion.p
                    className="text-gray-400 text-sm mt-2 md:mt-0"
                    whileHover={{ scale: 1.02 }}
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
