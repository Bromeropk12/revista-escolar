'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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

export default function PermisosPadresPage() {
  const [permisos, setPermisos] = useState<PermisoPadre[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPermiso, setSelectedPermiso] = useState<PermisoPadre | null>(null)
  const [comentarios, setComentarios] = useState('')
  const router = useRouter()

  useEffect(() => {
    fetchPermisos()
  }, [])

  const fetchPermisos = async () => {
    try {
      // En un escenario real, obtendríamos el ID del padre desde la sesión/autenticación
      // Por ahora, vamos a obtener todos los permisos pendientes para demo
      const response = await fetch('/api/padres/permisos')
      const data = await response.json()

      if (response.ok) {
        setPermisos(data.permisos || [])
      } else {
        console.error('Error fetching permisos:', data.error)
        setPermisos([])
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      setPermisos([])
    } finally {
      setLoading(false)
    }
  }

  const handleRespuesta = async (permisoId: string, estado: 'aprobado' | 'rechazado') => {
    try {
      // Encontrar el permiso para obtener el articulo_id
      const permiso = permisos.find(p => p.id === permisoId)
      if (!permiso) {
        alert('Permiso no encontrado')
        return
      }

      const response = await fetch(`/api/padres/permisos/${permiso.articulo_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          permisoId,
          estado,
          comentarios: comentarios.trim() || undefined
        })
      })

      const data = await response.json()

      if (response.ok) {
        alert(`Permiso ${estado === 'aprobado' ? 'aprobado' : 'rechazado'} exitosamente`)
        // Redirigir al inicio para que puedan ver la revista
        router.push(process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000'))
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
                  Gestión de Permisos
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
            Permisos Pendientes
          </h2>
          <div className="w-16 h-1 bg-red-600"></div>
        </div>

        {permisos.length === 0 ? (
          <div className="bg-white border-2 border-gray-300 p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-xl font-bold text-gray-600 mb-2 font-serif">No hay permisos pendientes</h3>
            <p className="text-gray-500">Todos los permisos han sido procesados.</p>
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
                          <div className="bg-gray-50 p-4 border-2 border-gray-200 max-h-64 overflow-y-auto">
                            <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                              {permiso.articulo?.contenido || 'Contenido no disponible'}
                            </div>
                          </div>
                        </div>

                        {permiso.articulo?.multimedia && permiso.articulo.multimedia.length > 0 && (
                          <div className="mb-4">
                            <p className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-2">Archivos Multimedia del Artículo</p>
                            <div className="space-y-3">
                              {permiso.articulo.multimedia.map((media, index) => {
                                const isImage = media.match(/\.(jpg|jpeg|png|gif|webp)$/i)
                                const isVideo = media.match(/\.(mp4|webm|ogg|avi|mov)$/i)
                                const isCanvaEmbed = media.includes('<iframe') && media.includes('canva.com')

                                return (
                                  <div key={index} className="border-2 border-gray-200 rounded-lg overflow-hidden">
                                    {isImage ? (
                                      <div className="relative w-full h-64 bg-gray-100">
                                        <Image
                                          src={media}
                                          alt={`Imagen ${index + 1} del artículo`}
                                          fill
                                          sizes="(max-width: 768px) 100vw, 768px"
                                          className="object-contain"
                                          unoptimized
                                        />
                                      </div>
                                    ) : isVideo ? (
                                      <div className="relative w-full bg-gray-100">
                                        <video
                                          controls
                                          className="w-full max-h-96"
                                          preload="metadata"
                                        >
                                          <source src={media} type="video/mp4" />
                                          <source src={media} type="video/webm" />
                                          <source src={media} type="video/ogg" />
                                          Tu navegador no soporta la reproducción de video.
                                        </video>
                                      </div>
                                    ) : isCanvaEmbed ? (
                                      <div className="relative w-full bg-gray-100 p-4">
                                        <div className="text-center mb-4">
                                          <svg className="w-12 h-12 text-blue-500 mx-auto mb-2" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                          </svg>
                                          <p className="text-sm font-bold text-gray-700">Vista Previa Interactiva de Canva</p>
                                          <p className="text-xs text-gray-500">Portafolio del estudiante incluido en el artículo</p>
                                        </div>
                                        <div className="bg-white border-2 border-gray-300 rounded-lg overflow-hidden">
                                          <div
                                            className="canva-preview-container w-full"
                                            style={{
                                              position: 'relative',
                                              width: '100%',
                                              height: '0',
                                              paddingTop: '56.25%',
                                              paddingBottom: '0',
                                              boxShadow: '0 2px 8px 0 rgba(63,69,81,0.16)',
                                              marginTop: '1.6em',
                                              marginBottom: '0.9em',
                                              overflow: 'hidden',
                                              borderRadius: '8px',
                                              willChange: 'transform'
                                            }}
                                          >
                                            <div
                                              style={{
                                                position: 'absolute',
                                                width: '100%',
                                                height: '100%',
                                                top: '0',
                                                left: '0',
                                                border: 'none',
                                                padding: '0',
                                                margin: '0'
                                              }}
                                              dangerouslySetInnerHTML={{
                                                __html: (() => {
                                                  // Procesar el HTML de Canva para optimizarlo
                                                  let processed = media
                                                    .replace(/autoplay[^"'\s]*/g, 'autoplay=false')
                                                    .replace(/allowfullscreen\s*=\s*["'][^"']*["']/gi, '')
                                                    .replace(/\s+allowfullscreen(?:\s*=?\s*["'][^"']*["'])?/gi, '');

                                                  // Asegurar que tenga allow="fullscreen"
                                                  if (!processed.includes('allow=')) {
                                                    processed = processed.replace(
                                                      /<iframe([^>]*)>/gi,
                                                      '<iframe$1 allow="fullscreen">'
                                                    );
                                                  }

                                                  return processed;
                                                })()
                                              }}
                                            />
                                          </div>
                                        </div>
                                        <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-2">
                                          <p className="text-xs text-blue-800">
                                            <strong>Nota:</strong> Este es el contenido interactivo que su hijo(a) ha creado. Por favor, revíselo completamente antes de otorgar el permiso de publicación.
                                          </p>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="p-4 bg-gray-100 text-center">
                                        <svg className="w-12 h-12 text-gray-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <p className="text-sm text-gray-600">Archivo multimedia {index + 1}</p>
                                        <a
                                          href={media}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:text-blue-800 text-sm underline"
                                        >
                                          Ver archivo
                                        </a>
                                      </div>
                                    )}
                                    <div className="p-2 bg-gray-50 text-xs text-gray-600 text-center">
                                      {isCanvaEmbed ? 'Contenido Interactivo Canva' : `Archivo ${index + 1} de ${permiso.articulo.multimedia.length}`}
                                    </div>
                                  </div>
                                )
                              })}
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