'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[]
  autor: string
  fecha: string
}

export default function HomePage() {
  const [articulos, setArticulos] = useState<Articulo[]>([])
  const [filteredArticulos, setFilteredArticulos] = useState<Articulo[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSeccion, setSelectedSeccion] = useState('todas')
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchArticulos()
  }, [])

  useEffect(() => {
    filterArticulos()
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Cargando revista...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-xl border-b-4 border-yellow-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-full">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Revista Académica Digital
                </h1>
                <p className="text-gray-700 font-medium">Programa Talentos - Colegio San Francisco IED</p>
              </div>
            </div>
            <Link
              href="/admin/login"
              className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white px-6 py-3 rounded-full text-sm font-bold shadow-lg transform hover:scale-105 transition-all duration-200 flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4 drop-shadow-lg">
            ¡Descubre los Talentos Excepcionales!
          </h2>
          <p className="text-xl text-white/90 mb-8 drop-shadow-md">
            Historias inspiradoras de creatividad, innovación y excelencia académica
          </p>
        </div>

        {/* Búsqueda y Filtro de secciones */}
        <div className="mb-12">
          {/* Campo de búsqueda */}
          <div className="text-center mb-8">
            <div className="max-w-md mx-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar artículos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-6 py-3 rounded-full bg-white/90 backdrop-blur-sm text-gray-800 placeholder-gray-500 border-2 border-transparent focus:border-yellow-400 focus:outline-none shadow-lg"
                />
                <div className="absolute right-3 top-3">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Filtro de secciones */}
          <h3 className="text-2xl font-bold text-white mb-6 text-center drop-shadow-lg">Explora por Categorías</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {secciones.map((seccion, index) => {
              const colors = [
                'from-pink-500 to-rose-500',
                'from-blue-500 to-cyan-500',
                'from-green-500 to-emerald-500',
                'from-purple-500 to-indigo-500',
                'from-yellow-500 to-orange-500'
              ]
              return (
                <button
                  key={seccion.value}
                  onClick={() => setSelectedSeccion(seccion.value)}
                  className={`px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 transform hover:scale-110 shadow-lg ${
                    selectedSeccion === seccion.value
                      ? `bg-gradient-to-r ${colors[index]} text-white ring-4 ring-white/50`
                      : 'bg-white/90 backdrop-blur-sm text-gray-800 hover:bg-white hover:shadow-xl'
                  }`}
                >
                  {seccion.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Artículos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArticulos.map((articulo, index) => {
            const cardColors = [
              'from-pink-400 to-pink-600',
              'from-blue-400 to-blue-600',
              'from-green-400 to-green-600',
              'from-purple-400 to-purple-600',
              'from-yellow-400 to-yellow-600',
              'from-indigo-400 to-indigo-600'
            ]
            const colorClass = cardColors[index % cardColors.length]

            return (
              <article key={articulo.id} className={`bg-gradient-to-br ${colorClass} rounded-2xl shadow-2xl overflow-hidden hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 group`}>
                {/* Multimedia */}
                {articulo.multimedia.length > 0 && (
                  <div className="aspect-video bg-white/20 backdrop-blur-sm relative overflow-hidden">
                    {articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <img
                        src={articulo.multimedia[0]}
                        alt={articulo.titulo}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                        onError={(e) => {
                          console.error('Error loading image:', articulo.multimedia[0])
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : articulo.multimedia[0].match(/\.(mp4|webm|ogg)$/i) ? (
                      <video
                        src={articulo.multimedia[0]}
                        className="w-full h-full object-cover"
                        controls
                        onError={(e) => {
                          console.error('Error loading video:', articulo.multimedia[0])
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-200">
                        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                )}

                <div className="p-6 text-white relative">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full border border-white/30">
                      {secciones.find(s => s.value === articulo.seccion)?.label}
                    </span>
                    <span className="text-sm bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                      {new Date(articulo.fecha).toLocaleDateString('es-ES')}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold mb-3 drop-shadow-lg line-clamp-2">
                    {articulo.titulo}
                  </h2>

                  <p className="text-white/90 mb-4 line-clamp-3 drop-shadow-md">
                    {articulo.contenido.substring(0, 150)}...
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-sm bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                      ✍️ {articulo.autor}
                    </span>
                    <Link
                      href={`/${articulo.id}`}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 border border-white/30 hover:border-white/50 inline-block"
                    >
                      Leer más →
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-8">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {filteredArticulos.length === 0 && !error && (
          <div className="text-center py-12">
            <p className="text-white/90 text-lg drop-shadow-lg">
              {searchTerm ? 'No se encontraron artículos que coincidan con tu búsqueda.' : 'No hay artículos disponibles en esta sección.'}
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-900 via-purple-900 to-gray-900 text-white mt-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
        <div className="relative max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center items-center mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-3 rounded-full mr-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                  Programa Talentos
                </h3>
                <p className="text-purple-200">Colegio San Francisco IED</p>
              </div>
            </div>
            <p className="text-lg text-gray-300 mb-2">
              Revista académica digital para visibilizar logros estudiantiles
            </p>
            <p className="text-sm text-gray-400">
              &copy; 2025 Todos los derechos reservados
            </p>
            <div className="mt-6 flex justify-center space-x-6">
              <div className="flex items-center text-sm text-gray-300">
                <svg className="w-4 h-4 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Creatividad
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <svg className="w-4 h-4 mr-2 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Innovación
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <svg className="w-4 h-4 mr-2 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Excelencia
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
