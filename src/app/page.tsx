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
  const [loading, setLoading] = useState(true)
  const [selectedSeccion, setSelectedSeccion] = useState('todas')

  useEffect(() => {
    fetchArticulos()
  }, [])

  const fetchArticulos = async () => {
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
    } else {
      setArticulos(data || [])
    }
    setLoading(false)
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Revista Académica Digital
              </h1>
              <p className="text-gray-600">Programa Talentos - Colegio San Francisco IED</p>
            </div>
            <Link
              href="/admin/login"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Área Administrativa
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Filtro de secciones */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {secciones.map((seccion) => (
              <button
                key={seccion.value}
                onClick={() => setSelectedSeccion(seccion.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedSeccion === seccion.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {seccion.label}
              </button>
            ))}
          </div>
        </div>

        {/* Artículos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articulos.map((articulo) => (
            <article key={articulo.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              {/* Multimedia */}
              {articulo.multimedia.length > 0 && (
                <div className="aspect-video bg-gray-200">
                  {articulo.multimedia[0].includes('image') ? (
                    <img
                      src={articulo.multimedia[0]}
                      alt={articulo.titulo}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={articulo.multimedia[0]}
                      className="w-full h-full object-cover"
                      controls
                    />
                  )}
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                    {secciones.find(s => s.value === articulo.seccion)?.label}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(articulo.fecha).toLocaleDateString('es-ES')}
                  </span>
                </div>

                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {articulo.titulo}
                </h2>

                <p className="text-gray-600 mb-4 line-clamp-3">
                  {articulo.contenido.substring(0, 150)}...
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    Por: {articulo.autor}
                  </span>
                  <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
                    Leer más →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {articulos.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No hay artículos disponibles en esta sección.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p>&copy; 2025 Colegio San Francisco IED - Programa Talentos</p>
            <p className="mt-2 text-gray-400">
              Revista académica digital para visibilizar logros estudiantiles
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
