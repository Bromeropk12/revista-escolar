'use client'

import { motion } from 'framer-motion'
import { FadeIn, HoverEffect } from './animations'

export default function VideoHero() {
  return (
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
                onClick={() => {
                  document.getElementById('search-section')?.scrollIntoView({ behavior: 'smooth' })
                }}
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
  )
}