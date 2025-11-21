'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { Articulo } from '@/types/articulos'
import { FadeIn, StaggerContainer, HoverEffect } from './animations'

interface ArticlesGridProps {
  articulos: Articulo[]
  loading: boolean
}

export default function ArticlesGrid({ articulos, loading }: ArticlesGridProps) {
  const secciones = [
    { value: 'todas', label: 'Todas las Secciones' },
    { value: 'portafolios', label: 'Portafolios Académicos' },
    { value: 'experiencias', label: 'Experiencias Pedagógicas' },
    { value: 'reflexiones', label: 'Reflexiones Críticas' },
    { value: 'creditos', label: 'Créditos y Reconocimientos' }
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <motion.div
            key={i}
            className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
          >
            <div className="aspect-[16/10] bg-gray-300 animate-pulse"></div>
            <div className="p-6 space-y-4">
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
    )
  }

  return (
    <FadeIn delay={0.6}>
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articulos.map((articulo, index) => (
          <motion.div
            key={articulo.id}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
          >
            <HoverEffect>
              <motion.article
                className="group relative bg-white rounded-2xl shadow-lg hover:shadow-xl transform transition-all duration-700 overflow-hidden border border-gray-100 cursor-pointer h-[500px]"
                whileHover={{ y: -15, scale: 1.03 }}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.15 }}
                onClick={() => window.location.href = `/${articulo.id}`}
              >
                {/* Elementos decorativos de fondo */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-red-500/10 to-transparent rounded-full transform translate-x-16 -translate-y-16"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-500/10 to-transparent rounded-full transform -translate-x-12 translate-y-12"></div>

                {/* Multimedia con diseño mejorado */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-t-2xl">
                  {articulo.multimedia && articulo.multimedia.length > 0 ? (
                    articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={articulo.multimedia[0]}
                          alt={articulo.titulo}
                          fill
                          className="object-cover transform transition-all duration-1000 group-hover:scale-110 group-hover:rotate-1"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          quality={95}
                          loading="lazy"
                          onError={(e) => {
                            console.error('Error loading image:', articulo.multimedia[0])
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-500" />

                        {/* Overlay con información */}
                        <div className="absolute bottom-4 left-4 right-4">
                          <motion.div
                            className="bg-white/90 backdrop-blur-sm rounded-2xl p-4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + index * 0.1 }}
                          >
                            <motion.span
                              className="inline-block text-xs font-bold px-3 py-1 text-white rounded-full mb-2 shadow-lg"
                              style={{ backgroundColor: 'rgb(122, 134, 208)' }}
                              whileHover={{ scale: 1.05 }}
                              transition={{ duration: 0.2 }}
                            >
                              {secciones.find(s => s.value === articulo.seccion)?.label}
                            </motion.span>
                            <div className="flex items-center justify-between text-xs text-gray-600">
                              <span className="font-medium">{articulo.autor}</span>
                              <span>
                                {new Date(articulo.fecha).toLocaleDateString('es-ES', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    ) : articulo.multimedia[0].match(/\.(mp4|webm|ogg)$/i) ? (
                      <div className="relative w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                        <motion.div
                          className="text-center text-white"
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.3 }}
                        >
                          <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4"
                          >
                            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </motion.div>
                          <p className="text-sm font-medium">Video disponible</p>
                        </motion.div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                        <motion.div
                          className="text-center"
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 1 }}
                        >
                          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <p className="text-sm text-gray-500 font-medium">Contenido académico</p>
                        </motion.div>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-50 to-blue-50">
                      <motion.div
                        className="text-center"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 1 }}
                      >
                        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-sm text-gray-500 font-medium">Contenido académico</p>
                      </motion.div>
                    </div>
                  )}
                </div>

                {/* Contenido principal con diseño mejorado */}
                <div className="relative p-6">
                  {/* Título con diseño destacado */}
                  <motion.h2
                    className="text-xl md:text-2xl font-bold text-black mb-4 font-serif leading-tight line-clamp-2 group-hover:text-red-600 transition-colors duration-300"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    {articulo.titulo}
                  </motion.h2>

                  {/* Extracto con mejor tipografía */}
                  <motion.p
                    className="text-gray-700 mb-6 line-clamp-3 leading-relaxed text-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                  >
                    {articulo.contenido.substring(0, 180)}...
                  </motion.p>

                  {/* Información adicional y CTA */}
                  <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                    <motion.div
                      className="flex items-center space-x-3"
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">
                          {articulo.autor.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-800">{articulo.autor}</p>
                        <p className="text-xs text-gray-500">Autor</p>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ x: 8, scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Link
                        href={`/${articulo.id}`}
                        className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-4 py-2 rounded-2xl font-bold text-sm transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                      >
                        <span>Leer más</span>
                        <motion.span
                          animate={{ x: [0, 4, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          →
                        </motion.span>
                      </Link>
                    </motion.div>
                  </div>
                </div>

                {/* Efecto de borde animado */}
                <motion.div
                  className="absolute inset-0 border-2 border-red-500 rounded-2xl opacity-0 group-hover:opacity-100 pointer-events-none"
                  initial={{ scale: 0.95 }}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.4 }}
                />
              </motion.article>
            </HoverEffect>
          </motion.div>
        ))}
      </StaggerContainer>
    </FadeIn>
  )
}