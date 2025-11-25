'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { Articulo } from '@/types/articulos'
import { FadeIn, StaggerContainer, HoverEffect } from './animations'
import { useDeviceType } from '@/hooks/useDeviceType'

interface ArticlesGridProps {
  articulos: Articulo[]
  loading: boolean
}

export default function ArticlesGrid({ articulos, loading }: ArticlesGridProps) {
  const { isMobile, prefersReducedMotion } = useDeviceType()

  const secciones = [
    { value: 'todas', label: 'Todas las Secciones' },
    { value: 'portafolios', label: 'Portafolios Académicos' },
    { value: 'experiencias', label: 'Experiencias Pedagógicas' },
    { value: 'reflexiones', label: 'Reflexiones Críticas' },
    { value: 'creditos', label: 'Créditos y Reconocimientos' }
  ]

  if (loading) {
    return (
      <div className={`grid grid-cols-1 ${isMobile ? 'gap-4' : 'md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10'}`}>
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className={`bg-white rounded-xl ${isMobile ? 'shadow-sm' : 'rounded-2xl md:rounded-3xl shadow-md md:shadow-lg'} overflow-hidden border border-gray-100 ${isMobile ? 'h-auto min-h-[320px]' : 'h-[520px] md:h-[580px]'} flex flex-col`}
            initial={isMobile || prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={isMobile || prefersReducedMotion ? { duration: 0.1 } : { duration: 0.3, delay: i * 0.05 }}
          >
            <div className={`${isMobile ? 'h-[160px]' : 'h-[200px] md:h-[220px]'} bg-gray-300 animate-pulse flex-shrink-0`}></div>
            <div className={`p-4 ${isMobile ? 'space-y-3' : 'p-6 md:p-7 space-y-4 md:space-y-5'} flex flex-col flex-grow`}>
              <div className={`bg-gray-300 rounded animate-pulse ${isMobile ? 'h-5' : 'h-6 md:h-8'}`}></div>
              <div className={`bg-gray-300 rounded animate-pulse ${isMobile ? 'h-4' : 'h-5 md:h-6'}`}></div>
              <div className="bg-gray-300 rounded animate-pulse w-3/4 h-3 md:h-4"></div>
              <div className="flex-grow"></div>
              <div className={`flex items-center justify-between pt-3 md:pt-5 border-t border-gray-100 mt-auto ${isMobile ? 'gap-3' : 'gap-4'}`}>
                <div className="flex items-center space-x-2 md:space-x-3">
                  <div className={`${isMobile ? 'w-10 h-10' : 'w-12 md:w-14 h-12 md:h-14'} bg-gray-300 rounded-full animate-pulse flex-shrink-0`}></div>
                  <div className="flex-1 space-y-1 md:space-y-2">
                    <div className="bg-gray-300 rounded animate-pulse h-2.5 md:h-3 w-20 md:w-24"></div>
                    <div className="bg-gray-300 rounded animate-pulse h-2 md:h-2 w-14 md:w-16"></div>
                  </div>
                </div>
                <div className={`bg-gray-300 rounded-full animate-pulse ${isMobile ? 'h-8 w-24' : 'h-9 md:h-11 w-28 md:w-32'}`}></div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    )
  }

  return (
    <FadeIn delay={isMobile || prefersReducedMotion ? 0 : 0.6}>
      <StaggerContainer className={`grid grid-cols-1 ${isMobile ? 'gap-4' : 'md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10'}`}>
        {articulos.map((articulo, index) => (
          <motion.div
            key={articulo.id}
            initial={isMobile || prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={isMobile || prefersReducedMotion ? { duration: 0.1 } : { duration: 0.4, delay: index * 0.05 }}
          >
            <HoverEffect>
              <motion.article
                className={`group relative bg-gradient-to-br from-white via-white to-gray-50/30 ${isMobile ? 'rounded-xl shadow-sm' : 'rounded-2xl md:rounded-[28px] shadow-lg hover:shadow-2xl'} transform transition-all duration-300 overflow-hidden border border-gray-200/60 cursor-pointer flex flex-col ${isMobile ? 'h-auto min-h-[320px]' : 'h-[520px] md:h-[580px]'}`}
                whileHover={isMobile || prefersReducedMotion ? {} : { y: -8, scale: 1.01 }}
                initial={isMobile || prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={isMobile || prefersReducedMotion ? { duration: 0.1 } : { duration: 0.5, delay: index * 0.08 }}
                onClick={() => window.location.href = `/${articulo.id}`}
              >
                {/* Efectos visuales - solo desktop para mejor performance */}
                {!isMobile && (
                  <>
                    {/* Brillo sutil en la esquina superior */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-red-500/10 via-red-400/5 to-transparent rounded-full transform translate-x-24 -translate-y-24 blur-3xl group-hover:from-red-500/15 transition-all duration-700"></div>

                    {/* Efecto de luz inferior */}
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-blue-500/5 via-purple-400/5 to-transparent rounded-full transform -translate-x-20 translate-y-20 blur-2xl"></div>
                  </>
                )}

                {/* Multimedia optimizada para móviles */}
                <div className={`relative ${isMobile ? 'h-[160px]' : 'h-[200px] md:h-[220px]'} overflow-hidden flex-shrink-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900`}>
                  {/* Efecto de brillo en imagen - solo desktop */}
                  {!isMobile && (
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                  )}

                  {articulo.multimedia && articulo.multimedia.length > 0 ? (
                    articulo.multimedia[0].includes('<iframe') && articulo.multimedia[0].includes('canva.com') ? (
                      <div className="relative w-full h-full bg-white overflow-hidden">
                        {isMobile ? (
                          // Versión optimizada para móviles - placeholder estático
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
                            <div className="text-center p-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                </svg>
                              </div>
                              <p className="text-xs font-bold text-gray-700">Portafolio Canva</p>
                              <p className="text-xs text-gray-500">Toca para ver</p>
                            </div>
                          </div>
                        ) : (
                          // Versión completa para desktop
                          <div
                            className="canva-preview-container w-full h-full transform scale-[0.3] origin-top-left"
                            style={{ width: '333%', height: '333%' }}
                          >
                            <div
                              dangerouslySetInnerHTML={{ __html: articulo.multimedia[0] }}
                              className="pointer-events-none"
                            />
                          </div>
                        )}
                        {/* Overlay con información - simplificado para móviles */}
                        <div className={`absolute inset-0 bg-gradient-to-t ${isMobile ? 'from-black/70' : 'from-black/60 via-transparent to-transparent'} flex items-end p-3 ${isMobile ? '' : 'md:p-4'}`}>
                          <div className="text-white">
                            <p className={`font-bold ${isMobile ? 'text-xs' : 'text-sm'}`}>Portafolio Canva</p>
                            <p className={`opacity-90 ${isMobile ? 'text-xs' : 'text-xs'}`}>Vista previa interactiva</p>
                          </div>
                        </div>
                      </div>
                    ) : articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={articulo.multimedia[0]}
                          alt={articulo.titulo}
                          fill
                          className={`object-cover transform transition-all ${isMobile ? 'duration-300' : 'duration-700 group-hover:scale-110 group-hover:brightness-110'}`}
                          sizes={isMobile ? "100vw" : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"}
                          quality={isMobile ? 75 : 95}
                          loading={isMobile ? "eager" : "lazy"}
                          priority={isMobile && index < 2} // Priorizar primeras 2 imágenes en móviles
                          onError={(e) => {
                            console.error('Error loading image:', articulo.multimedia[0])
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                        {/* Overlay con gradiente más sofisticado */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 group-hover:opacity-50 transition-opacity duration-500" />

                        {/* Badge de categoría con glassmorphism */}
                        <div className="absolute top-5 left-5">
                          <motion.span
                            className="inline-flex items-center text-xs font-bold px-4 py-2.5 text-white rounded-full shadow-xl backdrop-blur-md border border-white/20"
                            style={{ backgroundColor: 'rgba(122, 134, 208, 0.9)' }}
                            whileHover={{ scale: 1.08, y: -2 }}
                            transition={{ duration: 0.2, type: "spring", stiffness: 300 }}
                          >
                            <span className="w-1.5 h-1.5 bg-white rounded-full mr-2 animate-pulse"></span>
                            {secciones.find(s => s.value === articulo.seccion)?.label}
                          </motion.span>
                        </div>

                        {/* Fecha con diseño mejorado */}
                        <div className="absolute top-5 right-5">
                          <motion.div
                            className="bg-white/95 backdrop-blur-md rounded-xl px-3.5 py-2 shadow-lg border border-gray-100"
                            whileHover={{ scale: 1.05, y: -2 }}
                            transition={{ duration: 0.2 }}
                          >
                            <p className="text-xs font-bold text-gray-800 flex items-center">
                              <svg className="w-3.5 h-3.5 mr-1.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                              </svg>
                              {new Date(articulo.fecha).toLocaleDateString('es-ES', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </p>
                          </motion.div>
                        </div>
                      </div>
                    ) : articulo.multimedia[0].match(/\.(mp4|webm|ogg)$/i) ? (
                      <div className="relative w-full h-full bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
                        <motion.div
                          className="text-center text-white"
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.3 }}
                        >
                          <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl"
                          >
                            <svg className="w-9 h-9 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </motion.div>
                          <p className="text-sm font-bold tracking-wide">Video disponible</p>
                        </motion.div>
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 via-gray-50 to-white">
                        <motion.div
                          className="text-center"
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 1 }}
                        >
                          <svg className="w-20 h-20 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <p className="text-sm text-gray-500 font-bold">Contenido académico</p>
                        </motion.div>
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-50 via-red-25 to-white">
                      <motion.div
                        className="text-center"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 1 }}
                      >
                        <svg className="w-20 h-20 text-red-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-sm text-red-400 font-bold">Contenido académico</p>
                      </motion.div>
                    </div>
                  )}
                </div>

                {/* Contenido optimizado para móviles */}
                <div className={`relative ${isMobile ? 'p-4' : 'p-6 md:p-7'} flex flex-col flex-grow`}>
                  {/* Título optimizado */}
                  <motion.h2
                    className={`${isMobile ? 'text-lg' : 'text-xl md:text-[22px]'} font-bold text-gray-900 mb-3 ${isMobile ? '' : 'md:mb-4'} font-serif leading-snug line-clamp-2 ${isMobile ? '' : 'group-hover:text-red-600'} transition-colors duration-300 ${isMobile ? 'h-auto' : 'h-[60px]'}`}
                    whileHover={isMobile || prefersReducedMotion ? {} : { x: 2 }}
                    transition={{ duration: 0.3 }}
                  >
                    {articulo.titulo}
                  </motion.h2>

                  {/* Extracto optimizado */}
                  <motion.p
                    className={`text-gray-600 mb-4 ${isMobile ? '' : 'md:mb-5'} line-clamp-3 leading-relaxed ${isMobile ? 'text-sm' : 'text-[15px]'} ${isMobile ? 'h-auto' : 'h-[66px]'}`}
                    initial={isMobile || prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={isMobile || prefersReducedMotion ? {} : { delay: 0.2 + index * 0.1 }}
                  >
                    {isMobile ? articulo.contenido.substring(0, 100) + '...' : articulo.contenido.substring(0, 145) + '...'}
                  </motion.p>

                  {/* Espaciador flexible */}
                  <div className="flex-grow"></div>

                  {/* Footer optimizado para móviles */}
                  <div className={`flex items-center justify-between ${isMobile ? 'pt-4' : 'pt-6'} border-t border-gray-200/80 mt-auto ${isMobile ? 'gap-3' : 'gap-4'}`}>
                    <motion.div
                      className={`flex items-center ${isMobile ? 'space-x-2' : 'space-x-3'} flex-1 min-w-0`}
                      whileHover={isMobile || prefersReducedMotion ? {} : { scale: 1.03 }}
                      transition={{ duration: 0.2 }}
                    >
                      {/* Avatar optimizado */}
                      <div className={`${isMobile ? 'w-10 h-10' : 'w-12 md:w-14 h-12 md:h-14'} bg-gradient-to-br from-red-500 via-red-600 to-red-700 rounded-full flex items-center justify-center flex-shrink-0 ${isMobile ? 'shadow-md' : 'shadow-lg'} ring-2 ${isMobile ? 'ring-red-100' : 'ring-4 ring-red-100 group-hover:ring-red-200'} transition-all duration-300`}>
                        <span className={`${isMobile ? 'text-base' : 'text-lg'} text-white font-bold`}>
                          {articulo.autor.charAt(0).toUpperCase()}
                        </span>
                      </div>

                      {/* Información del autor */}
                      <div className="flex-1 min-w-0">
                        <p className={`${isMobile ? 'text-xs' : 'text-sm'} font-bold text-gray-900 truncate mb-0.5`}>{articulo.autor}</p>
                        <p className={`${isMobile ? 'text-xs' : 'text-xs'} text-gray-500 font-medium`}>Autor del artículo</p>
                      </div>
                    </motion.div>

                    {/* Botón CTA optimizado */}
                    <motion.div
                      whileHover={isMobile || prefersReducedMotion ? {} : { x: 4, scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.2, type: "spring", stiffness: 400 }}
                    >
                      <Link
                        href={`/${articulo.id}`}
                        className={`group/btn relative bg-gradient-to-r from-red-600 via-red-600 to-red-700 ${isMobile ? '' : 'hover:from-red-700 hover:via-red-700 hover:to-red-800'} text-white ${isMobile ? 'px-4 py-2' : 'px-6 py-3'} rounded-full font-bold ${isMobile ? 'text-xs' : 'text-sm'} transition-all duration-300 flex items-center space-x-2 shadow-lg ${isMobile ? '' : 'hover:shadow-2xl'} whitespace-nowrap overflow-hidden touch-manipulation min-h-[44px]`}
                      >
                        {/* Efecto de brillo en el botón - solo desktop */}
                        {!isMobile && (
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700"></div>
                        )}

                        <span className="relative z-10">Leer más</span>
                        <motion.span
                          className="relative z-10"
                          animate={isMobile || prefersReducedMotion ? {} : { x: [0, 4, 0] }}
                          transition={isMobile || prefersReducedMotion ? {} : { duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                        >
                          →
                        </motion.span>
                      </Link>
                    </motion.div>
                  </div>
                </div>

                {/* Borde animado - solo desktop */}
                {!isMobile && (
                  <motion.div
                    className="absolute inset-0 rounded-2xl md:rounded-[28px] opacity-0 group-hover:opacity-100 pointer-events-none"
                    style={{
                      background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.4) 0%, rgba(239, 68, 68, 0.3) 50%, rgba(220, 38, 38, 0.4) 100%)',
                      padding: '2px',
                      WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      WebkitMaskComposite: 'xor',
                      maskComposite: 'exclude'
                    }}
                    initial={{ scale: 0.98, opacity: 0 }}
                    whileHover={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  />
                )}
              </motion.article>
            </HoverEffect>
          </motion.div>
        ))}
      </StaggerContainer>
    </FadeIn>
  )
}