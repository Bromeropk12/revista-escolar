'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Image from 'next/image'
import { motion } from 'framer-motion'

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
      <header className="bg-gradient-to-r from-blue-50 via-white to-blue-50 border-b-4 border-blue-600 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/30 to-transparent"></div>
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex justify-between items-center"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex items-center space-x-6"
            >
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="relative"
              >
                <Image
                  src="/logo.jpeg"
                  alt="Logo Colegio San Francisco IED"
                  width={56}
                  height={56}
                  className="h-14 w-auto object-contain rounded-lg shadow-md"
                />
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg opacity-20 blur"></div>
              </motion.div>
              <div className="border-l-2 border-blue-200 pl-6">
                <motion.h1
                  className="text-3xl font-bold text-gray-900 font-serif bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Permiso de Publicación
                </motion.h1>
                <motion.p
                  className="text-sm text-gray-600 font-medium"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  Revisión completa del artículo - Padres de Familia
                </motion.p>
              </div>
            </motion.div>
            <motion.button
              whileHover={{
                scale: 1.05,
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                backgroundColor: '#4b5563'
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/')}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-all duration-300 flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Volver al Inicio</span>
            </motion.button>
          </motion.div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-8"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-3 font-serif flex items-center">
            <span className="w-3 h-12 bg-blue-600 mr-4 rounded-full"></span>
            Solicitud de Permiso de Publicación
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"></div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600 mt-4 text-lg"
          >
            Por favor, revise el artículo completo y tome su decisión sobre la publicación.
          </motion.p>
        </motion.div>

        {permisos.length === 0 ? (
          <div className="bg-white border-2 border-gray-300 p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-xl font-bold text-gray-600 mb-2 font-serif">No hay permisos pendientes</h3>
            <p className="text-gray-500">No tienes solicitudes de permiso pendientes para este artículo.</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="space-y-8"
          >
            {permisos.map((permiso, index) => (
              <motion.div
                key={permiso.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white border-2 border-gray-200 shadow-xl rounded-xl overflow-hidden"
              >
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4">
                  <div className="flex items-center space-x-3">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="bg-white bg-opacity-20 p-2 rounded-full"
                    >
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </motion.div>
                    <div>
                      <h3 className="text-xl font-bold text-white font-serif">
                        {permiso.articulo?.titulo || 'Título no disponible'}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs font-bold px-3 py-1 bg-yellow-500 text-yellow-900 rounded-full">
                          ⏳ Pendiente de Revisión
                        </span>
                        <span className="text-sm text-blue-100">
                          Solicitado el {new Date(permiso.fecha_solicitud).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                      {/* Información del estudiante y artículo */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200"
                        >
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="bg-green-200 p-2 rounded-full">
                              <svg className="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                            </div>
                            <h4 className="font-bold text-green-800">Estudiante</h4>
                          </div>
                          <p className="text-gray-800 font-semibold text-lg">{permiso.estudiante.nombre}</p>
                          <p className="text-sm text-gray-600">{permiso.estudiante.grado}° Grado - Curso {permiso.estudiante.curso}</p>
                        </motion.div>

                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200"
                        >
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="bg-purple-200 p-2 rounded-full">
                              <svg className="w-5 h-5 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                            </div>
                            <h4 className="font-bold text-purple-800">Autor del Artículo</h4>
                          </div>
                          <p className="text-gray-800 font-semibold text-lg">{permiso.articulo?.autor || 'Autor no disponible'}</p>
                          <p className="text-sm text-gray-600">
                            {permiso.articulo?.fecha ? new Date(permiso.articulo.fecha).toLocaleDateString('es-ES', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            }) : 'Fecha no disponible'}
                          </p>
                        </motion.div>
                      </div>

                        {/* Contenido completo del artículo */}
                        <div className="mb-6">
                          <p className="text-lg font-bold text-gray-800 uppercase tracking-wide mb-4">Contenido Completo del Artículo</p>
                          <div className="bg-white p-6 border-2 border-gray-200 rounded-lg shadow-sm">
                            <div className="prose prose-gray max-w-none">
                              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                {permiso.articulo?.contenido || 'Contenido no disponible'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Multimedia completa del artículo */}
                        {permiso.articulo?.multimedia && permiso.articulo.multimedia.length > 0 && (
                          <div className="mb-8">
                            <div className="flex items-center mb-6">
                              <div className="w-1 h-8 bg-blue-600 mr-4 rounded-full"></div>
                              <h3 className="text-xl font-bold text-gray-800 uppercase tracking-wide">
                                Archivos Multimedia del Artículo
                              </h3>
                            </div>

                            <div className="space-y-8">
                              {permiso.articulo.multimedia.map((media, index) => {
                                const isImage = media.match(/\.(jpg|jpeg|png|gif|webp)$/i)
                                const isVideo = media.match(/\.(mp4|webm|ogg|avi|mov)$/i)
                                const isCanvaEmbed = media.includes('<iframe') && media.includes('canva.com')

                                return (
                                  <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    className="bg-white border-2 border-gray-200 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                                  >
                                    {/* Header del elemento multimedia */}
                                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                          {isImage && (
                                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                              </svg>
                                            </div>
                                          )}
                                          {isVideo && (
                                            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                              <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M8 5v14l11-7z" />
                                              </svg>
                                            </div>
                                          )}
                                          {isCanvaEmbed && (
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                              <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                              </svg>
                                            </div>
                                          )}
                                          {!isImage && !isVideo && !isCanvaEmbed && (
                                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                              </svg>
                                            </div>
                                          )}
                                          <div>
                                            <h4 className="font-bold text-gray-800 text-sm">
                                              {isCanvaEmbed ? 'Contenido Interactivo Canva' :
                                               isImage ? `Imagen ${index + 1}` :
                                               isVideo ? `Video ${index + 1}` :
                                               `Archivo Multimedia ${index + 1}`}
                                            </h4>
                                            <p className="text-xs text-gray-600">
                                              {isCanvaEmbed ? 'Portafolio del estudiante' :
                                               isImage ? 'Imagen del artículo' :
                                               isVideo ? 'Video del artículo' :
                                               'Archivo adjunto'}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="text-xs text-gray-500 font-medium bg-gray-200 px-3 py-1 rounded-full">
                                          {index + 1} de {permiso.articulo.multimedia.length}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Contenido multimedia */}
                                    <div className="p-6">
                                      {isImage ? (
                                        <div className="relative">
                                          <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-100">
                                            <Image
                                              src={media}
                                              alt={`Imagen ${index + 1} del artículo`}
                                              width={800}
                                              height={600}
                                              className="w-full h-auto max-h-[500px] object-contain rounded-lg shadow-md"
                                              unoptimized
                                            />
                                          </div>
                                        </div>
                                      ) : isVideo ? (
                                        <div className="relative">
                                          <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-100">
                                            <video
                                              src={media}
                                              controls
                                              className="w-full h-auto max-h-[400px] rounded-lg shadow-md"
                                              preload="metadata"
                                            >
                                              Tu navegador no soporta la reproducción de video.
                                            </video>
                                          </div>
                                        </div>
                                      ) : isCanvaEmbed ? (
                                        <div className="space-y-4">
                                          <div className="text-center">
                                            <div className="inline-flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
                                              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                              </svg>
                                              <span className="text-sm font-bold text-blue-800">Vista Previa Interactiva de Canva</span>
                                            </div>
                                            <p className="text-xs text-gray-600 mt-2">Portafolio del estudiante incluido en el artículo</p>
                                          </div>

                                          <div className="bg-gray-50 rounded-xl overflow-hidden border-2 border-gray-100">
                                            <div className="p-4">
                                              <div
                                                dangerouslySetInnerHTML={{ __html: media }}
                                                className="canva-embed-container"
                                              />
                                            </div>
                                          </div>

                                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <div className="flex items-start space-x-3">
                                              <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                              </svg>
                                              <div>
                                                <p className="text-sm font-bold text-blue-800 mb-1">Contenido Interactivo</p>
                                                <p className="text-xs text-blue-700 leading-relaxed">
                                                  Este es el contenido interactivo que su hijo(a) ha creado. Por favor, revíselo completamente antes de otorgar el permiso de publicación.
                                                </p>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="flex items-center justify-center h-32 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl">
                                          <div className="text-center">
                                            <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <p className="text-sm text-gray-600 font-medium">Archivo multimedia</p>
                                            <p className="text-xs text-gray-500 mt-1">{media.split('/').pop()}</p>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </motion.div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Columna de acciones */}
                      <div className="lg:col-span-1">
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 }}
                        className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl border border-gray-200 sticky top-6"
                      >
                        <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Decisión
                        </h4>

                        {selectedPermiso?.id === permiso.id ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="space-y-4"
                          >
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Comentarios opcionales
                              </label>
                              <textarea
                                value={comentarios}
                                onChange={(e) => setComentarios(e.target.value)}
                                placeholder="Agregue comentarios si es necesario..."
                                rows={4}
                                className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-500 focus:outline-none transition-all duration-200 rounded-lg resize-none"
                              />
                            </div>

                            <div className="space-y-3">
                              <motion.button
                                whileHover={{ scale: 1.02, boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)' }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleRespuesta(permiso.id, 'aprobado')}
                                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-bold py-4 px-6 border-2 border-green-600 transition-all duration-300 rounded-lg flex items-center justify-center space-x-2 shadow-lg"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>✅ Aprobar Publicación</span>
                              </motion.button>

                              <motion.button
                                whileHover={{ scale: 1.02, boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)' }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleRespuesta(permiso.id, 'rechazado')}
                                className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white font-bold py-4 px-6 border-2 border-red-600 transition-all duration-300 rounded-lg flex items-center justify-center space-x-2 shadow-lg"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                <span>❌ Rechazar Publicación</span>
                              </motion.button>

                              <motion.button
                                whileHover={{ scale: 1.02, backgroundColor: '#6b7280' }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => {
                                  setSelectedPermiso(null)
                                  setComentarios('')
                                }}
                                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 border-2 border-gray-600 transition-all duration-300 rounded-lg shadow-md"
                              >
                                Cancelar
                              </motion.button>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.button
                            whileHover={{
                              scale: 1.05,
                              boxShadow: '0 8px 25px rgba(59, 130, 246, 0.3)',
                              backgroundColor: '#2563eb'
                            }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedPermiso(permiso)}
                            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 px-8 border-2 border-blue-600 transition-all duration-300 rounded-lg shadow-lg flex items-center justify-center space-x-2 uppercase tracking-wide"
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Tomar Decisión</span>
                          </motion.button>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  )
}