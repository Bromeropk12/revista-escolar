'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Image from 'next/image'
import { Articulo } from '@/types/articulos'
import { FadeIn, StaggerContainer, HoverEffect, ArticleSkeletonGrid } from '@/components/animations'
import { HeroCarousel } from '@/components/HeroCarousel'
import { StatsCarousel } from '@/components/StatsCarousel'
import { motion, AnimatePresence } from 'framer-motion'
import { AiOutlineInstagram, AiOutlineTwitter } from 'react-icons/ai'
import { SiTiktok } from 'react-icons/si'

export default function HomePage() {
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

  const fetchArticulos = async () => {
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
  }

  const filterArticulos = () => {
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
  }

  useEffect(() => {
    fetchArticulos()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSeccion])

  const secciones = [
    { value: 'todas', label: 'Todas las Secciones' },
    { value: 'portafolios', label: 'Portafolios Estudiantiles' },
    { value: 'experiencias', label: 'Experiencias Pedagógicas' },
    { value: 'reflexiones', label: 'Reflexiones Críticas' },
    { value: 'creditos', label: 'Créditos y Agradecimientos' }
  ]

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
        <FadeIn delay={0.2}>
          <div className="relative h-[85vh] md:h-[95vh] mb-20 rounded-3xl overflow-hidden shadow-2xl">
            {/* Video de Fondo */}
            <video
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
              poster="/hero/hero1.jpg"
            >
              <source src="/hero-video.mp4" type="video/mp4" />
              Tu navegador no soporta el elemento de video.
            </video>

            {/* Overlay con Gradiente */}
            <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-black/70"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

            {/* Elementos Decorativos Animados */}
            <motion.div
              className="absolute top-20 left-20 w-32 h-32 border-2 border-red-500/30 rounded-full"
              animate={{ rotate: 360, scale: [1, 1.1, 1] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="absolute bottom-20 right-20 w-24 h-24 border-2 border-white/20 rounded-full"
              animate={{ rotate: -360, scale: [1, 1.2, 1] }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            />

            {/* Contenido del Hero */}
            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 h-full flex items-center">
              <div className="text-center text-white space-y-10 w-full">
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="space-y-6"
                >
                  <motion.h1
                    className="text-5xl md:text-7xl font-bold font-serif leading-tight"
                    style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    Revista <span style={{ color: 'rgb(122, 134, 208)' }}>Académica</span>
                  </motion.h1>
                  <motion.p
                    className="text-xl md:text-2xl font-medium max-w-3xl mx-auto leading-relaxed"
                    style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.8 }}
                  >
                    Donde la creatividad, la innovación y el pensamiento crítico convergen para crear contenido que inspira y educa a las mentes del futuro.
                  </motion.p>
                </motion.div>

                {/* Estadísticas Rápidas */}
                <motion.div
                  className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 1.0 }}
                >
                  {[
                    { number: '500+', label: 'Estudiantes' },
                    { number: '50+', label: 'Artículos' },
                    { number: '10+', label: 'Categorías' },
                    { number: '25+', label: 'Profesores' }
                  ].map((stat, index) => (
                    <HoverEffect key={index}>
                      <motion.div
                        className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300"
                        whileHover={{ scale: 1.05, y: -5 }}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 1.2 + index * 0.1 }}
                      >
                        <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                          {stat.number}
                        </div>
                        <div className="text-sm text-gray-200 font-medium">
                          {stat.label}
                        </div>
                      </motion.div>
                    </HoverEffect>
                  ))}
                </motion.div>

                {/* Call to Action */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 1.5 }}
                  className="pt-8"
                >
                  <motion.button
                    className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-10 py-5 rounded-2xl text-lg font-bold shadow-2xl transition-all duration-300 flex items-center space-x-3 mx-auto"
                    whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>Explorar Revista</span>
                    <motion.span
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      ↓
                    </motion.span>
                  </motion.button>
                </motion.div>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Búsqueda y Filtro de secciones con Animaciones */}
        <FadeIn delay={0.3}>
          <div className="mb-12">
            {/* Campo de búsqueda */}
            <FadeIn delay={0.4}>
              <div className="text-center mb-8">
                <div className="max-w-lg mx-auto">
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <motion.input
                      type="text"
                      placeholder="Buscar en la revista..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-6 py-4 text-lg border-2 border-gray-300 bg-white text-gray-800 placeholder-gray-500 focus:border-red-600 focus:outline-none shadow-lg font-medium rounded-lg"
                      whileFocus={{ scale: 1.02, boxShadow: "0 0 0 3px rgba(220, 38, 38, 0.1)" }}
                      transition={{ duration: 0.2 }}
                    />
                    <motion.div
                      className="absolute right-4 top-4"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
            </FadeIn>

            {/* Filtro de secciones */}
            <FadeIn delay={0.5}>
              <div className="text-center mb-8">
                <motion.h3
                  className="text-2xl font-bold text-black mb-6 font-serif"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                >
                  Secciones de la Revista
                </motion.h3>
                <StaggerContainer className="flex flex-wrap justify-center gap-3">
                  {secciones.map((seccion, index) => (
                    <HoverEffect key={seccion.value}>
                      <motion.button
                        onClick={() => setSelectedSeccion(seccion.value)}
                        className={`px-6 py-3 text-sm font-bold border-2 transition-all duration-300 rounded-lg ${
                          selectedSeccion === seccion.value
                            ? 'bg-red-600 text-white border-red-600 shadow-lg scale-105'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-red-400 hover:bg-gray-50 hover:shadow-md'
                        }`}
                        style={selectedSeccion === seccion.value ? {} : { borderColor: 'rgb(122, 134, 208)', color: 'rgb(122, 134, 208)' }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        animate={selectedSeccion === seccion.value ? { scale: 1.05 } : { scale: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        {seccion.label}
                      </motion.button>
                    </HoverEffect>
                  ))}
                </StaggerContainer>
              </div>
            </FadeIn>
          </div>
        </FadeIn>

        {/* Artículos con Animaciones Avanzadas */}
        <FadeIn delay={0.6}>
          {loading ? (
            <ArticleSkeletonGrid />
          ) : (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredArticulos.map((articulo, index) => (
                <motion.div
                  key={articulo.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <HoverEffect>
                    <Link href={`/${articulo.id}`}>
                      <motion.article
                        className="group bg-white rounded-xl shadow-md hover:shadow-2xl transform transition-all duration-500 overflow-hidden hover:-translate-y-2"
                        whileHover={{ scale: 1.02 }}
                      >
                        {/* Multimedia con animación mejorada */}
                        {articulo.multimedia && articulo.multimedia.length > 0 && (
                          <div className="aspect-video relative overflow-hidden">
                            {articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                              <div className="relative w-full h-full">
                                <Image
                                  src={articulo.multimedia[0]}
                                  alt={articulo.titulo}
                                  fill
                                  className="object-cover transform transition-transform duration-700 group-hover:scale-110"
                                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                  quality={90}
                                  loading="lazy"
                                  unoptimized
                                  onError={(e) => {
                                    console.error('Error loading image:', articulo.multimedia[0])
                                    e.currentTarget.style.display = 'none'
                                  }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                              </div>
                            ) : articulo.multimedia[0].match(/\.(mp4|webm|ogg)$/i) ? (
                              <div className="relative w-full h-full">
                                <video
                                  src={articulo.multimedia[0]}
                                  className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                                  controls
                                  onError={(e) => {
                                    console.error('Error loading video:', articulo.multimedia[0])
                                    e.currentTarget.style.display = 'none'
                                  }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                              </div>
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                                <motion.div
                                  whileHover={{ rotate: 180 }}
                                  transition={{ duration: 0.5 }}
                                >
                                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                </motion.div>
                              </div>
                            )}
                          </div>
                        )}

                    <div className="p-6">
                      {/* Categoría y Fecha con animación */}
                      <motion.div
                        className="flex items-center justify-between mb-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + index * 0.1 }}
                      >
                        <motion.span
                          className="text-xs font-bold px-3 py-1 border-2 text-white rounded-full"
                          style={{ backgroundColor: 'rgb(122, 134, 208)', borderColor: 'rgb(122, 134, 208)' }}
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.2 }}
                        >
                          {secciones.find(s => s.value === articulo.seccion)?.label}
                        </motion.span>
                        <span className="text-xs text-gray-500 font-medium">
                          {new Date(articulo.fecha).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </motion.div>

                      {/* Título con animación */}
                      <motion.h2
                        className="text-xl font-bold text-black mb-3 font-serif leading-tight line-clamp-2 hover:text-red-600 transition-colors cursor-pointer"
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                      >
                        {articulo.titulo}
                      </motion.h2>

                      {/* Contenido con animación */}
                      <motion.p
                        className="text-gray-700 mb-4 line-clamp-3 leading-relaxed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 + index * 0.1 }}
                      >
                        {articulo.contenido.substring(0, 150)}...
                      </motion.p>

                      {/* Autor y Leer más con animación */}
                      <motion.div
                        className="flex items-center justify-between pt-4 border-t border-gray-200"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                      >
                        <span className="text-sm text-gray-600 font-medium">
                          Por: {articulo.autor}
                        </span>
                        <motion.div
                          whileHover={{ x: 5 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Link
                            href={`/${articulo.id}`}
                            className="text-red-600 hover:text-red-800 font-bold text-sm transition-colors duration-200 flex items-center group"
                          >
                            Leer artículo
                            <motion.span
                              className="ml-1"
                              animate={{ x: [0, 3, 0] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            >
                              →
                            </motion.span>
                          </Link>
                        </motion.div>
                      </motion.div>
                    </div>
                  </motion.article>
                </Link>
              </HoverEffect>
            </motion.div>
          ))}
        </StaggerContainer>
          )}
        </FadeIn>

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
                    Revista Académica Digital - Programa Talentos
                  </motion.p>
                </div>
              </motion.div>
            </FadeIn>
          </div>
        </footer>
      </FadeIn>
    </div>
  )
}
