'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Image from 'next/image'

interface PermisoPadre {
  id: string
  articulo_id: string
  estudiante_id: string
  padre_id: string
  estado: 'pendiente' | 'aprobado' | 'rechazado'
  fecha_solicitud: string
  fecha_respuesta?: string
  comentarios?: string
  articulo: {
    id: string
    titulo: string
    contenido: string
    autor: string
    fecha: string
    multimedia: string[]
  }
  estudiante: {
    id: string
    nombre: string
    grado: number
    curso: number
  }
  padre: {
    id: string
    nombre: string
    email: string
  }
}

export default function PermisoArticuloPage() {
  const { id } = useParams()
  const [permisos, setPermisos] = useState<PermisoPadre[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPermiso, setSelectedPermiso] = useState<PermisoPadre | null>(null)
  const [comentarios, setComentarios] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    if (id) {
      fetchPermisos()
    }
  }, [id])

  const fetchPermisos = async () => {
    try {
      // Obtener parámetros de la URL
      const urlParams = new URLSearchParams(window.location.search)
      const padreId = urlParams.get('padre_id')

      if (!padreId) {
        setError('Enlace inválido: falta identificación del padre')
        setLoading(false)
        return
      }

      // Obtener permisos para este artículo específico
      const response = await fetch(`/api/padres/permisos/${id}?padre_id=${padreId}`)
      const data = await response.json()

      if (response.ok) {
        setPermisos(data.permisos || [])
      } else {
        setError(data.error || 'Error al cargar permisos')
        setPermisos([])
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      setError('Error inesperado al cargar permisos')
      setPermisos([])
    } finally {
      setLoading(false)
    }
  }

  const handleRespuesta = async (permisoId: string, estado: 'aprobado' | 'rechazado') => {
    try {
      // Obtener padre_id de los parámetros de URL
      const urlParams = new URLSearchParams(window.location.search)
      const padreId = urlParams.get('padre_id')

      const response = await fetch(`/api/padres/permisos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          permisoId,
          estado,
          comentarios: comentarios.trim() || undefined,
          padreId // Para verificación adicional si es necesario
        })
      })

      const data = await response.json()

      if (response.ok) {
        const mensaje = estado === 'aprobado' 
          ? (data.publicado 
              ? '✅ Permiso aprobado. ¡El artículo ha sido publicado automáticamente!' 
              : '✅ Permiso aprobado. El artículo se publicará cuando todos los padres lo aprueben.')
          : '❌ Permiso rechazado exitosamente.'
        
        alert(mensaje)
        
        // Si el artículo fue publicado o rechazado, redirigir al inicio
        if (data.publicado || estado === 'rechazado') {
          router.push(process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000'))
        } else {
          // Si solo fue aprobado pero faltan más aprobaciones, actualizar la lista
          fetchPermisos()
          setSelectedPermiso(null)
          setComentarios('')
        }
      } else {
        alert('Error al procesar la respuesta: ' + data.error)
      }
    } catch (error) {
      console.error('Error responding to permiso:', error)
      alert('Error inesperado al procesar la respuesta')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando permisos...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">⚠️ {error}</div>
          <button
            onClick={() => router.push('/')}
            className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200"
          >
            ← Volver al Inicio
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-4 border-black shadow-lg">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <Image
                src="/logo.jpeg"
                alt="Logo Colegio San Francisco IED"
                width={48}
                height={48}
                className="h-12 w-auto object-contain"
              />
              <div>
                <h1 className="text-2xl font-bold text-black font-serif">
                  Permiso de Publicación
                </h1>
                <p className="text-sm text-gray-600">
                  Revista Académica Digital - Padres de Familia
                </p>
              </div>
            </div>
            <button
              onClick={() => router.push('/')}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200"
            >
              ← Volver al Inicio
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-black mb-2 font-serif">
            Solicitud de Permiso
          </h2>
          <div className="w-16 h-1 bg-red-600"></div>
        </div>

        {permisos.length === 0 ? (
          <div className="bg-white border-2 border-gray-300 p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-xl font-bold text-gray-600 mb-2 font-serif">No hay permisos pendientes</h3>
            <p className="text-gray-500">No tienes solicitudes de permiso pendientes para este artículo.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {permisos.map((permiso) => (
              <div key={permiso.id} className="bg-white border-2 border-gray-300 shadow-lg p-6">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between">
                  <div className="flex-1 mb-4 lg:mb-0">
                    <div className="flex items-start space-x-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-xs font-bold px-3 py-1 border-2 text-white bg-yellow-600 border-yellow-600">
                            ⏳ Pendiente
                          </span>
                          <span className="text-sm text-gray-600">
                            Solicitado el {new Date(permiso.fecha_solicitud).toLocaleDateString('es-ES')}
                          </span>
                        </div>

                        <h3 className="text-xl font-bold text-black mb-2 font-serif">
                          {permiso.articulo?.titulo || 'Título no disponible'}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-sm font-bold text-gray-700 uppercase tracking-wide">Estudiante</p>
                            <p className="text-gray-800">{permiso.estudiante.nombre}</p>
                            <p className="text-sm text-gray-600">{permiso.estudiante.grado}°{permiso.estudiante.curso}</p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-700 uppercase tracking-wide">Autor del Artículo</p>
                            <p className="text-gray-800">{permiso.articulo?.autor || 'Autor no disponible'}</p>
                            <p className="text-sm text-gray-600">
                              {permiso.articulo?.fecha ? new Date(permiso.articulo.fecha).toLocaleDateString('es-ES') : 'Fecha no disponible'}
                            </p>
                          </div>
                        </div>

                        <div className="mb-4">
                          <p className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">Contenido del Artículo</p>
                          <div className="bg-gray-50 p-4 border-2 border-gray-200 max-h-32 overflow-y-auto">
                            <p className="text-gray-700 text-sm leading-relaxed">
                              {permiso.articulo?.contenido ? permiso.articulo.contenido.substring(0, 300) + '...' : 'Contenido no disponible'}
                            </p>
                          </div>
                        </div>

                        {permiso.articulo?.multimedia && permiso.articulo.multimedia.length > 0 && (
                          <div className="mb-4">
                            <p className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">Archivos Multimedia</p>
                            <div className="flex space-x-2">
                              {permiso.articulo.multimedia.slice(0, 3).map((media, index) => (
                                <div key={index} className="w-16 h-16 bg-gray-200 border-2 border-gray-300 overflow-hidden relative">
                                  {media.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                    <Image
                                      src={media}
                                      alt={`Media ${index + 1}`}
                                      fill
                                      sizes="64px"
                                      className="object-cover"
                                      unoptimized
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gray-300">
                                      <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                      </svg>
                                    </div>
                                  )}
                                </div>
                              ))}
                              {permiso.articulo.multimedia.length > 3 && (
                                <div className="w-16 h-16 bg-gray-200 border-2 border-gray-300 flex items-center justify-center">
                                  <span className="text-xs font-bold text-gray-600">
                                    +{permiso.articulo.multimedia.length - 3}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col space-y-3 lg:ml-6">
                    {selectedPermiso?.id === permiso.id ? (
                      <div className="bg-gray-50 p-4 border-2 border-gray-200 space-y-3">
                        <textarea
                          value={comentarios}
                          onChange={(e) => setComentarios(e.target.value)}
                          placeholder="Comentarios opcionales..."
                          rows={3}
                          className="w-full px-3 py-2 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-600 focus:outline-none transition-all duration-200 text-sm"
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleRespuesta(permiso.id, 'aprobado')}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 border-2 border-green-600 transition-all duration-200 text-sm"
                          >
                            ✅ Aprobar
                          </button>
                          <button
                            onClick={() => handleRespuesta(permiso.id, 'rechazado')}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 border-2 border-red-600 transition-all duration-200 text-sm"
                          >
                            ❌ Rechazar
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedPermiso(null)
                            setComentarios('')
                          }}
                          className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200 text-sm"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedPermiso(permiso)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 border-2 border-blue-600 transition-all duration-200 uppercase tracking-wide"
                      >
                        Responder
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}