'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import AdminHeader from '@/components/AdminHeader'

interface Colaborador {
  id: string
  nombre: string
  email: string
  foto_perfil?: string
  telefono?: string
  fecha_nacimiento?: string
  bio?: string
  ultimo_acceso?: string
  created_at: string
  updated_at: string
}

interface Proceso {
  event_type: string
  metadata: any
  created_at: string
}

export default function ColaboradorProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const [colaborador, setColaborador] = useState<Colaborador | null>(null)
  const [procesos, setProcesos] = useState<Proceso[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    if (params.id) {
      fetchColaboradorProfile(params.id as string)
    }
  }, [session, status, router, params.id])

  const fetchColaboradorProfile = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/colaboradores/${id}`)
      const data = await response.json()

      if (data.success) {
        setColaborador(data.colaborador)
        setProcesos(data.ultimos_procesos)
      } else {
        setError(data.error || 'Error al cargar perfil')
      }
    } catch (err) {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getProcesoDescription = (proceso: Proceso) => {
    if (!proceso.metadata) return 'Acción administrativa'

    const metadata = proceso.metadata

    if (metadata.action === 'create_article') {
      return `Creó artículo: "${metadata.title || 'Sin título'}"`
    }
    if (metadata.action === 'update_article') {
      return `Editó artículo: "${metadata.title || 'Sin título'}"`
    }
    if (metadata.action === 'delete_article') {
      return `Eliminó artículo: "${metadata.title || 'Sin título'}"`
    }
    if (metadata.action === 'create_student') {
      return `Agregó estudiante: ${metadata.student_name || 'Nombre no disponible'}`
    }
    if (metadata.action === 'update_student') {
      return `Editó estudiante: ${metadata.student_name || 'Nombre no disponible'}`
    }
    if (metadata.action === 'delete_student') {
      return `Eliminó estudiante: ${metadata.student_name || 'Nombre no disponible'}`
    }
    if (metadata.action === 'approve_permission') {
      return `Aprobó permiso para artículo: "${metadata.article_title || 'Sin título'}"`
    }
    if (metadata.action === 'reject_permission') {
      return `Rechazó permiso para artículo: "${metadata.article_title || 'Sin título'}"`
    }

    return metadata.description || 'Acción administrativa'
  }

  const getProcesoIcon = (proceso: Proceso) => {
    if (!proceso.metadata) {
      return <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    }

    const metadata = proceso.metadata

    if (metadata.action?.includes('article')) {
      return <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    }
    if (metadata.action?.includes('student')) {
      return <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    }
    if (metadata.action?.includes('permission')) {
      return <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    }

    return <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  }

  const getProcesoType = (proceso: Proceso) => {
    if (!proceso.metadata) return 'Administrativo'

    const metadata = proceso.metadata

    if (metadata.action?.includes('article')) return 'Gestión de Artículos'
    if (metadata.action?.includes('student')) return 'Gestión de Estudiantes'
    if (metadata.action?.includes('permission')) return 'Gestión de Permisos'

    return 'Administrativo'
  }

  if (status === 'loading' || loading) {
    return <div>Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  if (error || !colaborador) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b-4 border-black shadow-lg">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Colegio San Francisco IED"
                  width={48}
                  height={48}
                  className="h-12 w-auto object-contain"
                />
                <div className="border-l-2 border-gray-300 pl-6">
                  <h1 className="text-2xl font-bold text-black font-serif">
                    Panel de Administración
                  </h1>
                  <p className="text-sm text-gray-600">
                    Perfil de Colaborador
                  </p>
                </div>
              </div>
              <AdminHeader variant="inline" />
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto py-12 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error || 'Colaborador no encontrado'}
            </div>
            <button
              onClick={() => router.push('/admin/colaboradores')}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200 uppercase tracking-wide"
            >
              ← Volver a Colaboradores
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b-4 border-black shadow-lg">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Image
                src="/logo.jpeg"
                alt="Logo Colegio San Francisco IED"
                width={48}
                height={48}
                className="h-12 w-auto object-contain"
              />
              <div className="border-l-2 border-gray-300 pl-6">
                <h1 className="text-2xl font-bold text-black font-serif">
                  Panel de Administración
                </h1>
                <p className="text-sm text-gray-600">
                  Perfil de {colaborador.nombre}
                </p>
              </div>
            </div>
            <AdminHeader variant="inline" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-12 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <button
            onClick={() => router.push('/admin/colaboradores')}
            className="mb-6 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-bold py-3 px-6 border-2 border-gray-600 hover:border-gray-700 transition-all duration-300 uppercase tracking-wide rounded-lg shadow-md hover:shadow-lg transform hover:scale-105 flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver a Colaboradores
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Información del Perfil */}
            <div className="lg:col-span-1">
              <div className="bg-white border-2 border-gray-200 shadow-xl rounded-xl overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6">
                  <div className="text-center">
                    <div className="relative w-32 h-32 mx-auto mb-4">
                      <div className="w-full h-full bg-white rounded-full overflow-hidden ring-4 ring-white shadow-lg">
                        {colaborador.foto_perfil ? (
                          <Image
                            src={colaborador.foto_perfil}
                            alt={colaborador.nombre}
                            width={128}
                            height={128}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-purple-500 text-4xl">
                            👨‍🏫
                          </div>
                        )}
                      </div>
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center shadow-md">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2 font-serif">
                      {colaborador.nombre}
                    </h2>
                    <div className="flex items-center justify-center text-purple-100">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      <p className="text-sm">
                        {colaborador.email}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="space-y-6">
                    {colaborador.telefono && (
                      <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Teléfono</p>
                          <p className="text-gray-900 font-medium">{colaborador.telefono}</p>
                        </div>
                      </div>
                    )}

                    {colaborador.fecha_nacimiento && (
                      <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Fecha de Nacimiento</p>
                          <p className="text-gray-900 font-medium">
                            {new Date(colaborador.fecha_nacimiento).toLocaleDateString('es-ES')}
                          </p>
                        </div>
                      </div>
                    )}

                    {colaborador.bio && (
                      <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border-l-4 border-purple-300">
                        <div className="flex items-start">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                            <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Biografía</p>
                            <p className="text-gray-900 italic leading-relaxed">{colaborador.bio}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                        <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Último Acceso</p>
                        <p className="text-gray-900 font-medium">
                          {colaborador.ultimo_acceso ? formatDate(colaborador.ultimo_acceso) : 'Nunca'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Miembro desde</p>
                        <p className="text-gray-900 font-medium">
                          {formatDate(colaborador.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Últimos Procesos */}
            <div className="lg:col-span-2">
              <div className="bg-white border-2 border-gray-200 shadow-xl rounded-xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                  <h3 className="text-xl font-bold text-white font-serif flex items-center">
                    <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    Últimos Procesos Realizados
                  </h3>
                  <p className="text-blue-100 text-sm mt-1">
                    Actividad reciente del colaborador en el sistema
                  </p>
                </div>

                <div className="p-6">
                  {procesos.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <p className="text-gray-500 text-lg font-medium">Sin actividad registrada</p>
                      <p className="text-gray-400 text-sm mt-1">
                        Este colaborador aún no ha realizado acciones en el sistema
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {procesos.map((proceso, index) => (
                        <div
                          key={index}
                          className="relative bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-300 hover:border-purple-200 animate-fade-in-up"
                          style={{ animationDelay: `${index * 150}ms` }}
                        >
                          <div className="flex items-start">
                            <div className="flex-shrink-0 mr-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center shadow-md">
                                {getProcesoIcon(proceso)}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                                  {getProcesoType(proceso)}
                                </h4>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                  {proceso.event_type.replace('_', ' ')}
                                </span>
                              </div>
                              <p className="text-gray-900 font-medium mb-2 leading-relaxed">
                                {getProcesoDescription(proceso)}
                              </p>
                              <div className="flex items-center text-sm text-gray-500">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {formatDate(proceso.created_at)}
                              </div>
                            </div>
                          </div>
                          {index < procesos.length - 1 && (
                            <div className="absolute left-6 top-16 w-px h-4 bg-gray-200"></div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}