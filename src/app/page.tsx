'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Image from 'next/image'
import { Articulo } from '@/types/articulos'

export default function HomePage() {
  const [articulos, setArticulos] = useState<Articulo[]>([])
  const [filteredArticulos, setFilteredArticulos] = useState<Articulo[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSeccion, setSelectedSeccion] = useState('todas')
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchArticulos()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    filterArticulos()
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
    <div className="min-h-screen bg-white">
      {/* Header - Estilo Periódico */}
      <header className="bg-white border-b-4 border-black shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo y Título */}
            <div className="flex items-center space-x-8">
              <div className="bg-white p-3 rounded-lg shadow-lg border-2 border-gray-200">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Colegio San Francisco IED"
                  width={96}
                  height={96}
                  className="h-24 w-auto object-contain"
                />
              </div>
              <div className="border-l-2 border-gray-300 pl-8">
                <h1 className="text-5xl font-bold text-black font-serif leading-tight">
                  Revista Académica
                </h1>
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
              </div>
            </div>

            {/* Botón Admin */}
            <Link
              href="/admin/login"
              className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-none text-sm font-bold shadow-lg transition-colors duration-200 flex items-center space-x-2 border-2 border-black"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Panel Admin</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        {/* Hero Section - Más Llamativa */}
        <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white mb-16 overflow-hidden">
          {/* Elementos decorativos de fondo */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-32 h-32 border-2 border-red-600 rounded-full"></div>
            <div className="absolute bottom-10 right-10 w-24 h-24 border-2 border-red-600 rounded-full"></div>
            <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-red-600 rounded-full opacity-20"></div>
            <div className="absolute bottom-1/4 right-1/3 w-20 h-20 bg-red-600 rounded-full opacity-20"></div>
          </div>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="text-center">
              {/* Logo destacado */}
              <div className="mb-8">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Colegio San Francisco IED"
                  width={128}
                  height={128}
                  className="h-32 w-auto mx-auto object-contain filter brightness-0 invert"
                />
              </div>

              {/* Título principal impactante */}
              <h2 className="text-6xl md:text-7xl font-bold mb-6 font-serif leading-tight tracking-wide">
                <span className="text-white">REVISTA</span>
                <br />
                <span style={{ color: 'rgb(122, 134, 208)' }}>ACADÉMICA</span>
              </h2>

              {/* Subtítulo */}
              <div className="max-w-3xl mx-auto mb-8">
                <p className="text-2xl md:text-3xl text-gray-300 mb-4 font-light leading-relaxed">
                  Programa Talentos
                </p>
                <p className="text-lg text-gray-400 font-medium">
                  Colegio San Francisco IED
                </p>
              </div>

              {/* Línea divisoria elegante */}
              <div className="flex items-center justify-center mb-8">
                <div className="w-32 h-1 bg-red-600"></div>
                <div className="mx-4 text-red-600 text-2xl">✦</div>
                <div className="w-32 h-1 bg-red-600"></div>
              </div>

              {/* Descripción llamativa */}
              <div className="max-w-4xl mx-auto mb-12">
                <p className="text-xl md:text-2xl text-gray-200 leading-relaxed font-light">
                  Historias inspiradoras de <span className="text-red-400 font-semibold">creatividad</span>,
                  <span className="text-red-400 font-semibold"> innovación</span> y
                  <span className="text-red-400 font-semibold"> excelencia académica</span>
                </p>
              </div>

              {/* Estadísticas o valores destacados */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6">
                  <div className="text-4xl mb-2">🎨</div>
                  <h3 className="text-lg font-bold text-white mb-2">Creatividad</h3>
                  <p className="text-gray-300 text-sm">Expresión artística excepcional</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6">
                  <div className="text-4xl mb-2">🚀</div>
                  <h3 className="text-lg font-bold text-white mb-2">Innovación</h3>
                  <p className="text-gray-300 text-sm">Pensamiento disruptivo</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-6">
                  <div className="text-4xl mb-2">🏆</div>
                  <h3 className="text-lg font-bold text-white mb-2">Excelencia</h3>
                  <p className="text-gray-300 text-sm">Logros académicos destacados</p>
                </div>
              </div>

              {/* Fecha destacada */}
              <div className="mt-12">
                <div className="inline-block bg-red-600 text-white px-8 py-4 rounded-lg shadow-lg">
                  <p className="text-lg font-bold">
                    Edición {new Date().getFullYear()}
                  </p>
                  <p className="text-sm opacity-90">
                    {new Date().toLocaleDateString('es-ES', {
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Búsqueda y Filtro de secciones */}
        <div className="mb-12">
          {/* Campo de búsqueda */}
          <div className="text-center mb-8">
            <div className="max-w-lg mx-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar en la revista..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-6 py-4 text-lg border-2 border-gray-300 bg-white text-gray-800 placeholder-gray-500 focus:border-red-600 focus:outline-none shadow-lg font-medium"
                />
                <div className="absolute right-4 top-4">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Filtro de secciones */}
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-black mb-6 font-serif">Secciones de la Revista</h3>
            <div className="flex flex-wrap justify-center gap-3">
              {secciones.map((seccion) => (
                <button
                  key={seccion.value}
                  onClick={() => setSelectedSeccion(seccion.value)}
                  className={`px-6 py-3 text-sm font-bold border-2 transition-all duration-300 ${
                    selectedSeccion === seccion.value
                      ? 'bg-red-600 text-white border-red-600 shadow-lg'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-red-400 hover:bg-gray-50'
                  }`}
                  style={selectedSeccion === seccion.value ? {} : { borderColor: 'rgb(122, 134, 208)', color: 'rgb(122, 134, 208)' }}
                >
                  {seccion.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Artículos - Estilo Periódico */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredArticulos.map((articulo) => (
            <article key={articulo.id} className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
              {/* Multimedia */}
              {articulo.multimedia && articulo.multimedia.length > 0 && (
                <div className="aspect-video bg-gray-100 relative overflow-hidden border-b border-gray-300">
                  {articulo.multimedia[0].match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                    <Image
                      src={articulo.multimedia[0]}
                      alt={articulo.titulo}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      unoptimized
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
                </div>
              )}

              <div className="p-6">
                {/* Categoría y Fecha */}
                <div className="flex items-center justify-between mb-4">
                  <span
                    className="text-xs font-bold px-3 py-1 border-2 text-white"
                    style={{ backgroundColor: 'rgb(122, 134, 208)', borderColor: 'rgb(122, 134, 208)' }}
                  >
                    {secciones.find(s => s.value === articulo.seccion)?.label}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">
                    {new Date(articulo.fecha).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>

                {/* Título */}
                <h2 className="text-xl font-bold text-black mb-3 font-serif leading-tight line-clamp-2 hover:text-red-600 transition-colors">
                  {articulo.titulo}
                </h2>

                {/* Contenido */}
                <p className="text-gray-700 mb-4 line-clamp-3 leading-relaxed">
                  {articulo.contenido.substring(0, 150)}...
                </p>

                {/* Autor y Leer más */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span className="text-sm text-gray-600 font-medium">
                    Por: {articulo.autor}
                  </span>
                  <Link
                    href={`/${articulo.id}`}
                    className="text-red-600 hover:text-red-800 font-bold text-sm transition-colors duration-200 flex items-center"
                  >
                    Leer artículo →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-8">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {filteredArticulos.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="bg-gray-100 border-2 border-gray-300 p-8 max-w-md mx-auto">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-700 text-lg font-medium">
                {searchTerm ? 'No se encontraron artículos que coincidan con tu búsqueda.' : 'No hay artículos disponibles en esta sección.'}
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer - Estilo Periódico */}
      <footer className="bg-black text-white mt-16 border-t-4 border-red-600">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Logo y Nombre */}
            <div className="text-center md:text-left">
              <Image
                src="/logo.jpeg"
                alt="Logo Colegio San Francisco IED"
                width={48}
                height={48}
                className="h-12 w-auto mx-auto md:mx-0 mb-4 object-contain"
              />
              <h3 className="text-xl font-bold font-serif" style={{ color: 'rgb(122, 134, 208)' }}>
                Programa Talentos
              </h3>
              <p className="text-gray-300">Colegio San Francisco IED</p>
            </div>

            {/* Descripción */}
            <div className="text-center">
              <h4 className="text-lg font-bold mb-4 font-serif">Revista Académica Digital</h4>
              <p className="text-gray-300 leading-relaxed">
                Plataforma dedicada a visibilizar los logros y experiencias pedagógicas
                de estudiantes con talentos excepcionales.
              </p>
            </div>

            {/* Valores */}
            <div className="text-center md:text-right">
              <h4 className="text-lg font-bold mb-4 font-serif">Nuestros Valores</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-center md:justify-end">
                  <div className="w-2 h-2 bg-red-600 rounded-full mr-2"></div>
                  <span className="text-gray-300">Creatividad</span>
                </div>
                <div className="flex items-center justify-center md:justify-end">
                  <div className="w-2 h-2 bg-red-600 rounded-full mr-2"></div>
                  <span className="text-gray-300">Innovación</span>
                </div>
                <div className="flex items-center justify-center md:justify-end">
                  <div className="w-2 h-2 bg-red-600 rounded-full mr-2"></div>
                  <span className="text-gray-300">Excelencia</span>
                </div>
              </div>
            </div>
          </div>

          {/* Línea divisoria */}
          <div className="border-t border-gray-700 mt-8 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-400 text-sm">
                &copy; {new Date().getFullYear()} Colegio San Francisco IED. Todos los derechos reservados.
              </p>
              <p className="text-gray-400 text-sm mt-2 md:mt-0">
                Revista Académica Digital - Programa Talentos
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
