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
 * Versión móvil de la página principal
 * Optimizada para dispositivos táctiles con UX simplificada y performance mejorada
 */
export default function HomePageMobile() {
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

  // Loading state simplificado para móvil
  if (loading) {
    return <HomeLoadingStates variant="full" />
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header Optimizado para Móvil */}
      <FadeIn delay={0}>
        <header className="border-b-4 border-black shadow-xl sticky top-0 z-50 backdrop-blur-sm bg-white/95">
          <div className="max-w-7xl mx-auto px-3">
            <div className="flex justify-between items-center py-3">
              {/* Logo y Título Simplificado */}
              <FadeIn delay={0} direction="left">
                <div className="flex items-center space-x-2">
                  <HoverEffect>
                    <div className="bg-white p-1.5 rounded-lg shadow-md border-2 border-gray-200">
                      <Image
                        src="/logo.jpeg"
                        alt="Logo Colegio San Francisco IED"
                        width={96}
                        height={96}
                        priority
                        className="h-10 w-auto object-contain"
                      />
                    </div>
                  </HoverEffect>
                  <div className="border-l-2 border-gray-300 pl-2 min-w-0 flex-1">
                    <motion.h1
                      className="text-xl font-bold text-black font-serif leading-tight truncate"
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.1 }}
                    >
                      Revista Académica
                    </motion.h1>
                    <p className="text-sm text-gray-600 font-medium truncate">
                      Programa Talentos
                    </p>
                    <div className="mt-2">
                      <Link
                        href="/magazine"
                        className="inline-flex items-center px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-full transition-all duration-200 shadow-md"
                      >
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        Ver Revista
                      </Link>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* Navegación Móvil Simplificada */}
              <div className="flex items-center">
                <FadeIn delay={0}>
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

            {/* Menú Móvil Expandido Simplificado */}
            <motion.div
              initial={false}
              animate={isMenuOpen ? "open" : "closed"}
              variants={{
                open: { opacity: 1, height: "auto", marginTop: 12, y: 0 },
                closed: { opacity: 0, height: 0, marginTop: 0, y: -10 }
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 shadow-lg">
                <AdminHeader />
              </div>
            </motion.div>
          </div>
        </header>
      </FadeIn>

      <main className="max-w-7xl mx-auto py-4 px-3">
        {/* Hero Section Simplificado para Móvil */}
        <Suspense fallback={
          <div className="relative min-h-[60vh] mb-8 rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-gray-900 via-gray-800 to-black animate-pulse">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-white text-lg px-4 text-center">Cargando...</div>
            </div>
          </div>
        }>
          <VideoHero />
        </Suspense>

        {/* Galería Institucional - Layout Vertical */}
        <Suspense fallback={
          <div className="mb-8">
            <div className="text-center mb-6">
              <div className="h-8 bg-gray-300 rounded animate-pulse mx-auto w-64 mb-2"></div>
              <div className="h-4 bg-gray-300 rounded animate-pulse mx-auto w-48"></div>
            </div>
            <div className="space-y-4">
              {galleryData.map((_, i) => (
                <div key={i} className="aspect-[4/3] bg-gray-300 rounded-xl animate-pulse"></div>
              ))}
            </div>
          </div>
        }>
          <GallerySection />
        </Suspense>

        {/* Búsqueda y Filtros - Mobile First */}
        <Suspense fallback={
          <div className="mb-8">
            <div className="text-center mb-6">
              <div className="max-w-lg mx-auto">
                <div className="h-12 bg-gray-300 rounded-lg animate-pulse"></div>
              </div>
            </div>
            <div className="text-center mb-8">
              <div className="h-8 bg-gray-300 rounded animate-pulse mx-auto w-64 mb-3"></div>
              <div className="h-4 bg-gray-300 rounded animate-pulse mx-auto w-48 mb-6"></div>
              <div className="grid grid-cols-1 gap-3">
                {sectionFilters.slice(0, 3).map((_, i) => (
                  <div key={i} className="h-20 bg-gray-300 rounded-xl animate-pulse"></div>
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

        {/* Artículos - Single Column Layout */}
        <Suspense fallback={
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100"
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.1 }}
              >
                <div className="aspect-[16/10] bg-gray-300 animate-pulse"></div>
                <div className="p-4 space-y-3">
                  <div className="h-3 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-5 bg-gray-300 rounded animate-pulse"></div>
                  <div className="h-3 bg-gray-300 rounded animate-pulse w-3/4"></div>
                  <div className="flex justify-between items-center pt-3">
                    <div className="w-8 h-8 bg-gray-300 rounded-full animate-pulse"></div>
                    <div className="h-8 bg-gray-300 rounded-xl animate-pulse w-20"></div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        }>
          <ArticlesGrid articulos={articulos} loading={loading} />
        </Suspense>

        {/* Paginación Simplificada */}
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>

        {/* Estados de Error Simplificados */}
        {error && <HomeErrorStates error={error} variant="inline" />}

        {/* Estado Vacío Simplificado */}
        {totalCount === 0 && !error && (
          <HomeEmptyStates />
        )}
      </main>

      {/* Footer Simplificado para Móvil */}
      <FadeIn delay={0}>
        <footer className="bg-gradient-to-br from-black via-gray-900 to-black text-white mt-12 border-t-4 border-red-600">
          <div className="max-w-7xl mx-auto py-12 px-3">
            <div className="grid grid-cols-1 gap-8">
              {/* Logo y Nombre Simplificado */}
              <FadeIn delay={0}>
                <motion.div
                  className="text-center"
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.1 }}
                >
                  <HoverEffect>
                    <div className="bg-white p-1.5 rounded-lg inline-block mb-4">
                      <Image
                        src="/logo.jpeg"
                        alt="Logo Colegio San Francisco IED"
                        width={64}
                        height={64}
                        className="h-16 w-auto object-contain"
                      />
                    </div>
                  </HoverEffect>
                  <motion.h3
                    className="text-2xl font-bold font-serif mb-2"
                    style={{ color: 'rgb(122, 134, 208)' }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                  >
                    Programa Talentos
                  </motion.h3>
                  <p className="text-gray-300 text-lg">Colegio San Francisco IED</p>
                  <p className="text-gray-400 text-sm mt-1">Formando líderes del mañana</p>
                </motion.div>
              </FadeIn>

              {/* Descripción Simplificada */}
              <FadeIn delay={0}>
                <motion.div
                  className="text-center"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.1 }}
                >
                  <h4 className="text-xl font-bold mb-4 font-serif">Revista Académica Digital</h4>
                  <p className="text-gray-300 leading-relaxed text-base mb-6 px-2">
                    Plataforma dedicada a visibilizar los logros y experiencias pedagógicas
                    de estudiantes con talentos excepcionales.
                  </p>
                  <motion.div
                    className="flex justify-center"
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                  >
                    <div className="bg-gradient-to-r from-red-600 to-red-700 px-4 py-2 rounded-xl">
                      <span className="text-white font-bold text-sm">✨ Innovación Educativa</span>
                    </div>
                  </motion.div>
                </motion.div>
              </FadeIn>

              {/* Valores Simplificados */}
              <FadeIn delay={0}>
                <motion.div
                  className="text-center"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.1 }}
                >
                  <h4 className="text-xl font-bold mb-4 font-serif">Nuestros Valores</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { icon: "🎨", text: "Creatividad", color: "text-pink-400" },
                      { icon: "🚀", text: "Innovación", color: "text-blue-400" },
                      { icon: "🏆", text: "Excelencia", color: "text-yellow-400" },
                      { icon: "🤝", text: "Colaboración", color: "text-green-400" }
                    ].map((valor, index) => (
                      <motion.div
                        key={valor.text}
                        className="flex flex-col items-center group"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.1 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <motion.div
                          className={`w-8 h-8 bg-red-600 rounded-full mb-2 flex items-center justify-center group-active:scale-95 ${valor.color}`}
                          animate={{}}
                          transition={{}}
                        >
                          <span className="text-sm">{valor.icon}</span>
                        </motion.div>
                        <span className="text-gray-300 text-sm text-center group-active:text-white transition-colors">
                          {valor.text}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </FadeIn>

              {/* Redes Sociales Optimizadas para Touch */}
              <FadeIn delay={0}>
                <motion.div
                  className="text-center"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.1 }}
                >
                  <h4 className="text-xl font-bold mb-4 font-serif">Síguenos</h4>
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
                          className={`text-gray-300 ${social.color} transition-all duration-300 p-3 rounded-xl ${social.bgColor} hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/30 touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center`}
                          whileTap={{ scale: 0.95 }}
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.1 }}
                          aria-label={social.label}
                        >
                          <social.icon className="w-6 h-6" />
                        </motion.a>
                      </HoverEffect>
                    ))}
                  </div>
                  <motion.p
                    className="text-gray-400 text-xs mt-4"
                    animate={{}}
                    transition={{}}
                  >
                    Conecta con nuestra comunidad
                  </motion.p>
                </motion.div>
              </FadeIn>
            </div>

            {/* Línea divisoria simplificada */}
            <FadeIn delay={0}>
              <motion.div
                className="border-t border-gray-700 mt-12 pt-6"
                initial={{}}
                animate={{}}
                transition={{}}
              >
                <div className="flex flex-col space-y-2 text-center">
                  <motion.p
                    className="text-gray-400 text-xs"
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
                  >
                    &copy; {new Date().getFullYear()} Colegio San Francisco IED. Todos los derechos reservados.
                  </motion.p>
                  <motion.p
                    className="text-gray-400 text-xs"
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.1 }}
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