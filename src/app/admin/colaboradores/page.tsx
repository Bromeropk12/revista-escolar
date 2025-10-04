'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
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
}

export default function ColaboradoresPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    fetchColaboradores()
  }, [session, status, router])

  const fetchColaboradores = async () => {
    try {
      const response = await fetch('/api/admin/colaboradores')
      const data = await response.json()

      if (data.success) {
        setColaboradores(data.colaboradores)
      } else {
        setError(data.error || 'Error al cargar colaboradores')
      }
    } catch (err) {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return <div>Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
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
                  Colaboradores
                </p>
              </div>
            </div>
            <AdminHeader variant="inline" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-12 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-black mb-4 font-serif">
              Colaboradores
            </h2>
            <div className="w-24 h-1 bg-red-600 mx-auto mb-6"></div>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto">
              Gestiona y visualiza los perfiles de los administradores del sistema
            </p>
          </div>

          <div className="text-center mb-8">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 px-6 border-2 border-transparent hover:border-purple-300 transition-all duration-300 uppercase tracking-wide text-sm rounded-lg shadow-md hover:shadow-lg transform hover:scale-105"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver al Dashboard
            </Link>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {colaboradores.map((colaborador, index) => (
              <div
                key={colaborador.id}
                className="bg-white border-2 border-gray-200 shadow-lg hover:shadow-2xl hover:border-purple-300 transition-all duration-300 cursor-pointer transform hover:-translate-y-1 group"
                onClick={() => router.push(`/admin/colaboradores/${colaborador.id}`)}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="p-6">
                  <div className="text-center mb-6">
                    <div className="relative w-24 h-24 mx-auto mb-4">
                      <div className="w-full h-full bg-gradient-to-br from-purple-100 to-blue-100 rounded-full overflow-hidden ring-4 ring-purple-200 group-hover:ring-purple-300 transition-all duration-300">
                        {colaborador.foto_perfil ? (
                          <Image
                            src={colaborador.foto_perfil}
                            alt={colaborador.nombre}
                            width={96}
                            height={96}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-purple-500 text-3xl">
                            👨‍🏫
                          </div>
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 font-serif group-hover:text-purple-700 transition-colors duration-300">
                      {colaborador.nombre}
                    </h3>
                    <div className="flex items-center justify-center mb-3">
                      <svg className="w-4 h-4 text-gray-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      <p className="text-gray-600 text-sm">
                        {colaborador.email}
                      </p>
                    </div>
                    {colaborador.bio && (
                      <div className="bg-gray-50 rounded-lg p-3 mb-4">
                        <p className="text-gray-700 text-sm line-clamp-2 italic">
                          "{colaborador.bio}"
                        </p>
                      </div>
                    )}
                    <div className="flex items-center justify-center text-xs text-gray-500 mb-4">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                      </svg>
                      Miembro desde {new Date(colaborador.created_at).getFullYear()}
                    </div>
                  </div>
                  <div className="text-center">
                    <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold py-3 px-6 border-2 border-transparent hover:border-purple-300 transition-all duration-300 uppercase tracking-wide text-sm rounded-lg shadow-md hover:shadow-lg transform hover:scale-105">
                      <span className="flex items-center justify-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Ver Perfil Completo
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {colaboradores.length === 0 && !error && (
            <div className="text-center py-12">
              <p className="text-gray-500">No hay colaboradores registrados</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}