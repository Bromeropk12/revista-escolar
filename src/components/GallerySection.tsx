'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { FadeIn, StaggerContainer, HoverEffect } from './animations'

export default function GallerySection() {
  const galleryItems = [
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
  ]

  return (
    <FadeIn delay={0.3}>
      <div className="mb-20">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-black mb-4 font-serif">
            Nuestra <span style={{ color: 'rgb(122, 134, 208)' }}>Institución</span>
          </h2>
          <div className="w-32 h-1 bg-gradient-to-r from-red-600 to-red-700 mx-auto mb-6"></div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Un entorno educativo que combina tradición, innovación y excelencia académica
          </p>
        </motion.div>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {galleryItems.map((item, index) => (
            <HoverEffect key={index}>
              <motion.div
                className="group relative aspect-[4/3] rounded-3xl overflow-hidden shadow-xl cursor-pointer"
                whileHover={{ scale: 1.05, y: -10 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 + index * 0.2 }}
              >
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-500" />

                {/* Contenido */}
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <motion.div
                    className="text-3xl mb-3"
                    whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    {item.icon}
                  </motion.div>
                  <motion.h3
                    className="text-xl md:text-2xl font-bold mb-2 font-serif"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    {item.title}
                  </motion.h3>
                  <motion.p
                    className="text-sm text-gray-200 leading-relaxed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 + index * 0.2 }}
                  >
                    {item.description}
                  </motion.p>
                </div>

                {/* Efecto de brillo */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                  initial={{ x: '-100%' }}
                  whileHover={{ x: '100%' }}
                  transition={{ duration: 0.6 }}
                />
              </motion.div>
            </HoverEffect>
          ))}
        </StaggerContainer>
      </div>
    </FadeIn>
  )
}