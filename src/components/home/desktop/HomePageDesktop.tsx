'use client'

import { lazy, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { FadeIn, StaggerContainer, HoverEffect, ArticleSkeletonGrid } from '@/components/animations'
import AdminHeader from '@/components/AdminHeader'
import { motion, AnimatePresence } from 'framer-motion'
import { AiOutlineInstagram, AiOutlineTwitter } from 'react-icons/ai'
import { SiTiktok } from 'react-icons/si'
import Pagination from '@/components/Pagination'
import { useHomePageData } from '@/hooks/useHomePageData'
import { HomeLoadingStates } from '../shared/HomeLoadingStates'
import { HomeErrorStates, HomeEmptyStates } from '../shared/HomeErrorStates'

// Lazy load heavy components
const VideoHero = lazy(() => import('@/components/VideoHero'))
const GallerySection = lazy(() => import('@/components/GallerySection'))
const SearchSection = lazy(() => import('@/components/SearchSection'))
const ArticlesGrid = lazy(() => import('@/components/ArticlesGrid'))

/**
 * Versión desktop de la página principal
 * Optimizada para pantallas grandes con animaciones complejas y interacciones avanzadas
 */
export default function HomePageDesktop() {
  const {
    selectedSeccion,
    currentPage,
    isMenuOpen,
    articulos,
    totalCount,
    totalPages,
    stats,
    loading,
    error,
    secciones,
    galleryData,
    sectionFilters,
    setSelectedSeccion,
    setCurrentPage,
    toggleMenu
  } = useHomePageData()

  // Loading state completo
  if (loading) {
    return <HomeLoadingStates variant="full" />
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header Moderno con Animaciones Complejas */}
      <FadeIn delay={0.1}>
        <header className="border-b-4 border-black shadow-xl sticky top-0 z-50 backdrop-blur-sm bg-white/95">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              {/* Logo y Título con Animación Compleja */}
              <FadeIn delay={0.2} direction="left">
                <div className="flex items-center space-x-8">
                  <HoverEffect>
                    <div className="bg-white p-3 rounded-xl shadow-lg border-2 border-gray-200 hover:border-red-300 transition-colors">
                      <Image
                        src="/logo.jpeg"
                        alt="Logo Colegio San Francisco IED"
                        width={128}
                        height={128}
                        priority
                        className="h-24 w-auto object-contain"
                      />
                    </div>
                  </HoverEffect>
                  <div className="border-l-2 border-gray-300 pl-8">
                    <motion.h1
                      className="text-5xl font-bold text-black font-serif leading-tight"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      Revista Académica
                    </motion.h1>
                    <p className="text-xl text-gray-600 font-medium">
                      Programa Talentos • Colegio San Francisco IED
                    </p>
                    <p className="text-sm text-gray-500 font-medium">
                      {new Date().toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                    <div className="mt-6">
                      <Link
                        href="/magazine"
                        className="inline-flex items-center px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-full transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        Ver Revista Interactiva
                      </Link>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* Navegación Desktop con Animaciones */}
              <div className="flex items-center space-x-4">
                {/* Botón Admin / Perfil Admin - Desktop */}
                <FadeIn delay={0.3} direction="right" className="hidden md:block">
                  <AdminHeader />
                </FadeIn>

                {/* Menú Hamburguesa - Desktop (solo si es necesario) */}
                <FadeIn delay={0.4} className="md:hidden">
                  <button
                    onClick={toggleMenu}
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

            {/* Menú Móvil Expandido */}
            <motion.div
              initial={false}
              animate={isMenuOpen ? "open" : "closed"}
              variants={{
                open: { opacity: 1, height: "auto", marginTop: 16, y: 0 },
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

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        {/* Hero Section con Video de Fondo - Desktop Completo */}
        <Suspense fallback={
          <div className="relative h-[95vh] mb-20 rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-black animate-pulse">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-white text-2xl">Cargando...</div>
            </div>
          </div>
        }>
          <VideoHero />
        </Suspense>

        {/* Galería Institucional - Desktop Layout */}
        <Suspense fallback={
          <div className="mb-20">
            <div className="text-center mb-12">
              <div className="h-12 bg-gray-300 rounded animate-pulse mx-auto w-96 mb-4"></div>
              <div className="h-6 bg-gray-300 rounded animate-pulse mx-auto w-64"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {galleryData.map((_, i) => (
                <div key={i} className="aspect-[4/3] bg-gray-300 rounded-3xl animate-pulse"></div>
              ))}
            </div>
          </div>
        }>
          <GallerySection />
        </Suspense>

        {/* Búsqueda y Filtros - Desktop Completo */}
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
                {sectionFilters.map((_, i) => (
                  <div key={i} className="h-32 bg-gray-300 rounded-3xl animate-pulse"></div>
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

        {/* Artículos - Desktop Grid Completo */}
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
          <ArticlesGrid articulos={articulos} loading={loading} />
        </Suspense>

        {/* Paginación */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />

        {/* Estados de Error */}
        {error && <HomeErrorStates error={error} variant="inline" />}

        {/* Estado Vacío */}
        {totalCount === 0 && !error && (
          <HomeEmptyStates />
        )}
      </main>

      {/* Footer Completo con Animaciones Avanzadas */}
      <FadeIn delay={1.0}>
        <footer className="bg-gradient-to-br from-black via-gray-900 to-black text-white mt-20 border-t-4 border-red-600 relative overflow-hidden">
          {/* Elementos decorativos animados complejos */}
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
              {/* Logo y Nombre con animación completa */}
              <FadeIn delay={1.1}>
                <motion.div
                  className="text-center md:text-left"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <HoverEffect>
                    <div className="bg-white p-2 rounded-xl inline-block mb-6">
                      <Image
                        src="/logo.jpeg"
                        alt="Logo Colegio San Francisco IED"
                        width={80}
                        height={80}
                        className="h-20 w-auto object-contain"
                      />
                    </div>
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

              {/* Descripción con animación completa */}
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

              {/* Valores con animación completa */}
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

              {/* Redes Sociales con animación completa */}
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

            {/* Línea divisoria con animación completa */}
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
}