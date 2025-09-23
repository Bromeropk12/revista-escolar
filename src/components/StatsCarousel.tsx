'use client'

import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

interface Stat {
  icon: string
  title: string
  value: string
  description: string
  color: string
}

const stats: Stat[] = [
  {
    icon: '📊',
    title: 'Tasa de Aprobación',
    value: '95%',
    description: 'De nuestros estudiantes aprueban sus materias con excelencia',
    color: 'from-blue-500 to-blue-600'
  },
  {
    icon: '🎓',
    title: 'Ingreso Universitario',
    value: '85%',
    description: 'De nuestros graduados ingresan a universidades de prestigio',
    color: 'from-green-500 to-green-600'
  },
  {
    icon: '🏆',
    title: 'Premios Nacionales',
    value: '20+',
    description: 'Reconocimientos obtenidos por nuestros estudiantes este año',
    color: 'from-purple-500 to-purple-600'
  },
  {
    icon: '🌟',
    title: 'Proyectos Destacados',
    value: '150+',
    description: 'Proyectos de investigación y desarrollo presentados',
    color: 'from-yellow-500 to-yellow-600'
  },
  {
    icon: '🤝',
    title: 'Alianzas Educativas',
    value: '30+',
    description: 'Instituciones colaboradoras a nivel nacional e internacional',
    color: 'from-red-500 to-red-600'
  },
  {
    icon: '📚',
    title: 'Recursos Educativos',
    value: '1000+',
    description: 'Materiales didácticos disponibles en nuestra biblioteca digital',
    color: 'from-indigo-500 to-indigo-600'
  },
  {
    icon: '🔬',
    title: 'Laboratorios',
    value: '12',
    description: 'Espacios equipados para investigación y experimentación',
    color: 'from-teal-500 to-teal-600'
  },
  {
    icon: '🎨',
    title: 'Talleres Artísticos',
    value: '8',
    description: 'Espacios dedicados al desarrollo de la creatividad',
    color: 'from-pink-500 to-pink-600'
  }
]

export function StatsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const scrollToNext = () => {
    if (containerRef.current) {
      const newIndex = (currentIndex + 1) % stats.length
      setCurrentIndex(newIndex)
      containerRef.current.scrollTo({
        left: (containerRef.current.scrollWidth / stats.length) * newIndex,
        behavior: 'smooth'
      })
    }
  }

  useEffect(() => {
    const interval = setInterval(scrollToNext, 3000)
    return () => clearInterval(interval)
  }, [currentIndex])

  return (
    <div className="w-full py-12 overflow-hidden bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-gray-900 mb-8 text-center"
        >
          Impacto y Logros
        </motion.h2>
        
        <div
          ref={containerRef}
          className="flex overflow-x-hidden snap-x snap-mandatory -mx-4"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              className="min-w-full sm:min-w-[50%] lg:min-w-[33.333%] flex-shrink-0 snap-center px-4"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="bg-white rounded-2xl shadow-xl p-6 h-full">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} mb-4`}>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{stat.title}</h3>
                <p className="text-3xl font-bold bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent mb-3">
                  {stat.value}
                </p>
                <p className="text-gray-600">{stat.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="flex justify-center mt-6 gap-2">
          {stats.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index)
                containerRef.current?.scrollTo({
                  left: (containerRef.current.scrollWidth / stats.length) * index,
                  behavior: 'smooth'
                })
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                currentIndex === index ? 'bg-red-600 w-4' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}