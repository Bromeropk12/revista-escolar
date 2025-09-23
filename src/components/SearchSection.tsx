'use client'

import { motion } from 'framer-motion'
import { FadeIn, StaggerContainer, HoverEffect } from './animations'

interface SearchSectionProps {
  searchTerm: string
  selectedSeccion: string
  onSearchChange: (term: string) => void
  onSeccionChange: (seccion: string) => void
}

export default function SearchSection({
  searchTerm,
  selectedSeccion,
  onSearchChange,
  onSeccionChange
}: SearchSectionProps) {
  const secciones = [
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
  ]

  return (
    <FadeIn delay={0.3}>
      <div className="mb-12" id="search-section">
        <motion.div
          className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border border-gray-100"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          {/* Campo de búsqueda */}
          <div className="text-center mb-10">
            <motion.h2
              className="text-3xl md:text-4xl font-bold text-black mb-6 font-serif"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              Descubre Nuestro Contenido
            </motion.h2>
            <div className="max-w-2xl mx-auto">
              <motion.div
                className="relative"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <motion.input
                  type="text"
                  placeholder="Buscar artículos, autores, temas..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full px-8 py-6 text-xl border-2 border-gray-300 bg-gray-50 text-gray-800 placeholder-gray-500 focus:border-red-600 focus:bg-white shadow-xl font-medium rounded-2xl transition-all duration-300"
                  whileFocus={{ scale: 1.02, boxShadow: "0 0 0 4px rgba(220, 38, 38, 0.1)" }}
                  transition={{ duration: 0.2 }}
                />
                <motion.div
                  className="absolute right-6 top-6"
                  whileHover={{ scale: 1.2, rotate: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Filtro de secciones */}
          <div className="text-center">
            <motion.h3
              className="text-2xl font-bold text-black mb-8 font-serif"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              Explora por Secciones
            </motion.h3>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
              {secciones.map((seccion, index) => (
                <HoverEffect key={seccion.value}>
                  <motion.div
                    className={`relative p-6 rounded-3xl border-2 transition-all duration-500 cursor-pointer overflow-hidden ${
                      selectedSeccion === seccion.value
                        ? `bg-gradient-to-br ${seccion.gradient} text-white border-transparent shadow-2xl scale-105`
                        : `${seccion.bgColor} border-gray-200 hover:border-red-300 hover:shadow-xl`
                    }`}
                    onClick={() => onSeccionChange(seccion.value)}
                    whileHover={{
                      scale: selectedSeccion === seccion.value ? 1.05 : 1.08,
                      y: -8,
                      boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ opacity: 0, y: 50, scale: 0.8 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: selectedSeccion === seccion.value ? 1.05 : 1
                    }}
                    transition={{ duration: 0.6, delay: 0.8 + index * 0.1, ease: "easeOut" }}
                  >
                    {/* Elementos decorativos de fondo */}
                    <div className="absolute inset-0 opacity-10">
                      <motion.div
                        className={`absolute top-4 right-4 w-16 h-16 rounded-full ${selectedSeccion === seccion.value ? 'bg-white/20' : 'bg-gray-300/50'}`}
                        animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      />
                      <motion.div
                        className={`absolute bottom-4 left-4 w-12 h-12 rounded-full ${selectedSeccion === seccion.value ? 'bg-white/20' : 'bg-gray-300/50'}`}
                        animate={{ rotate: -360, scale: [1, 1.2, 1] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                      />
                    </div>

                    {/* Contenido principal */}
                    <div className="relative z-10 text-center space-y-4">
                      <motion.div
                        className={`text-4xl md:text-5xl mb-3 ${selectedSeccion === seccion.value ? 'text-white' : 'text-gray-700'}`}
                        whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 0.5 }}
                      >
                        {seccion.icon}
                      </motion.div>

                      <motion.h4
                        className={`text-lg md:text-xl font-bold leading-tight ${
                          selectedSeccion === seccion.value ? 'text-white' : 'text-gray-800'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.2 }}
                      >
                        {seccion.label}
                      </motion.h4>

                      <motion.p
                        className={`text-sm leading-relaxed ${
                          selectedSeccion === seccion.value ? 'text-white/90' : 'text-gray-600'
                        }`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.0 + index * 0.1 }}
                      >
                        {seccion.description}
                      </motion.p>

                      {/* Indicador de selección */}
                      {selectedSeccion === seccion.value && (
                        <motion.div
                          className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.3, type: "spring" }}
                        >
                          <motion.div
                            className="w-3 h-3 bg-red-600 rounded-full"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          />
                        </motion.div>
                      )}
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

            {/* Estadísticas de secciones */}
            <motion.div
              className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.4 }}
            >
              {[
                { icon: '📚', number: '50+', label: 'Artículos' },
                { icon: '👥', number: '25+', label: 'Autores' },
                { icon: '📅', number: '12+', label: 'Meses' },
                { icon: '⭐', number: '4.9', label: 'Calificación' }
              ].map((stat, index) => (
                <HoverEffect key={index}>
                  <motion.div
                    className="bg-white p-4 rounded-2xl border border-gray-200 hover:shadow-lg transition-all duration-300 text-center"
                    whileHover={{ scale: 1.05, y: -3 }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 1.6 + index * 0.1 }}
                  >
                    <div className="text-2xl mb-2">{stat.icon}</div>
                    <div className="text-xl md:text-2xl font-bold text-red-600 mb-1">
                      {stat.number}
                    </div>
                    <div className="text-sm text-gray-600 font-medium">
                      {stat.label}
                    </div>
                  </motion.div>
                </HoverEffect>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </FadeIn>
  )
}