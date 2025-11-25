'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { FadeIn, StaggerContainer, HoverEffect } from './animations'

interface GalleryImage {
  id: string
  url: string
  title?: string
  description?: string
}

export default function GallerySection() {
  const router = useRouter()
  const [galleryItems, setGalleryItems] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchGalleryImages = async () => {
      try {
        const response = await fetch('/api/gallery')
        const data = await response.json()
        if (response.ok) {
          // Tomar solo las primeras 6 imágenes para la página principal
          setGalleryItems(data.images.slice(0, 6))
        }
      } catch (error) {
        console.error('Error fetching gallery images:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchGalleryImages()
  }, [])

  const getIconForIndex = (index: number) => {
    const icons = ['🏢', '📚', '🎭', '🎨', '⚽', '🔬']
    return icons[index] || '📸'
  }

  if (loading) {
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
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <motion.div
                key={i}
                className="aspect-[4/3] rounded-3xl bg-gray-300 animate-pulse"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
              />
            ))}
          </div>
        </div>
      </FadeIn>
    )
  }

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
            <HoverEffect key={item.id}>
              <motion.div
                className="group relative aspect-[4/3] rounded-3xl overflow-hidden shadow-xl cursor-pointer"
                whileHover={{ scale: 1.05, y: -10 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 + index * 0.2 }}
              >
                <Image
                  src={item.url}
                  alt={item.title || `Imagen ${index + 1}`}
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
                    {getIconForIndex(index)}
                  </motion.div>
                  <motion.h3
                    className="text-xl md:text-2xl font-bold mb-2 font-serif"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    {item.title || `Imagen ${index + 1}`}
                  </motion.h3>
                  <motion.p
                    className="text-sm text-gray-200 leading-relaxed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 + index * 0.2 }}
                  >
                    {item.description || 'Imagen de nuestra institución'}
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

        {/* Botón Ver Galería */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          <button
            onClick={() => router.push('/galeria')}
            className="inline-flex items-center bg-gradient-to-r from-red-600 via-red-600 to-red-700 hover:from-red-700 hover:via-red-700 hover:to-red-800 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-2xl"
          >
            <span className="mr-3">Ver Galería Completa</span>
            <motion.span
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              →
            </motion.span>
          </button>
        </motion.div>
      </div>
    </FadeIn>
  )
}