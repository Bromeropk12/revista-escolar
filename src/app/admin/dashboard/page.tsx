'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Image from 'next/image'
import { useNotifications } from '@/components/NotificationProvider'
import AdminHeader from '@/components/AdminHeader'

export default function DashboardPage() {
   const { data: session, status } = useSession()
   const router = useRouter()
   const { addNotification } = useNotifications()

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    // Inicializar servicio de notificaciones automáticamente cuando un admin ingresa
    const initService = async () => {
      try {
        const response = await fetch('/api/admin/init-service')
        const data = await response.json()

        if (data.success) {
          addNotification('success', 'Servicio Inicializado', 'El servicio de notificaciones está funcionando correctamente')
        } else {
          addNotification('warning', 'Servicio No Inicializado', data.message || 'No se pudo inicializar el servicio automáticamente')
        }
      } catch (error) {
        addNotification('error', 'Error de Inicialización', 'No se pudo conectar con el servicio de notificaciones')
      }
    }

    initService()

    // Atajos de teclado
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'a':
            e.preventDefault()
            router.push('/admin/articulos')
            break
          case 'p':
            e.preventDefault()
            router.push('/admin/padres')
            break
          case 'o':
            e.preventDefault()
            router.push('/admin/orden')
            break
          case 'g':
            e.preventDefault()
            router.push('/admin/galeria')
            break
          case 'e':
            e.preventDefault()
            router.push('/admin/test-notificaciones')
            break
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [session, status, router, addNotification])

  if (status === 'loading') {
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
            {/* Logo y Título */}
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
                  Revista Académica Digital
                </p>
              </div>
            </div>

            {/* Opciones de Administrador */}
            <AdminHeader variant="inline" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-12 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Título de la sección */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-black mb-4 font-serif">
              Gestión de Contenidos
            </h2>
            <div className="w-24 h-1 bg-red-600 mx-auto mb-6"></div>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto">
              Administra los artículos, permisos y genera la revista académica
            </p>
            <div className="mt-6 flex justify-center flex-wrap gap-4 text-sm text-gray-500">
              <span className="flex items-center">
                <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">Ctrl+A</kbd>
                <span className="ml-2">Nuevo Artículo</span>
              </span>
              <span className="flex items-center">
                <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">Ctrl+P</kbd>
                <span className="ml-2">Gestionar Padres</span>
              </span>
              <span className="flex items-center">
                <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">Ctrl+O</kbd>
                <span className="ml-2">Ordenar Artículos</span>
              </span>
              <span className="flex items-center">
                <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">Ctrl+G</kbd>
                <span className="ml-2">Gestión de Galería</span>
              </span>
              <span className="flex items-center">
                <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">Ctrl+E</kbd>
                <span className="ml-2">Test Notificaciones</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Gestión de Artículos */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Gestión de Artículos
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Crear, editar y eliminar artículos de la revista académica
                  </p>
                </div>
                <button
                  onClick={() => router.push('/admin/articulos')}
                  className="w-full bg-black hover:bg-gray-800 text-white font-bold py-4 px-6 border-2 border-black transition-all duration-200 uppercase tracking-wide"
                >
                  Gestionar Artículos
                </button>
              </div>
            </div>

            {/* Gestión de Padres */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Gestión de Padres
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Administrar permisos y accesos de los padres de familia
                  </p>
                </div>
                <button
                  onClick={() => router.push('/admin/padres')}
                  className="w-full bg-black hover:bg-gray-800 text-white font-bold py-4 px-6 border-2 border-black transition-all duration-200 uppercase tracking-wide"
                >
                  Gestionar Padres
                </button>
              </div>
            </div>

            {/* Gestión de Galería */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-yellow-100 p-4 rounded-full inline-block mb-4">
                    <svg className="h-12 w-12 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Gestión de Galería
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Administrar imágenes de la galería institucional con drag & drop
                  </p>
                </div>
                <button
                  onClick={() => router.push('/admin/galeria')}
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-4 px-6 border-2 border-yellow-600 transition-all duration-200 uppercase tracking-wide"
                >
                  Gestionar Galería
                </button>
              </div>
            </div>

            {/* Ordenar Artículos */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Ordenar Artículos
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Organizar el orden de aparición de los artículos en el PDF
                  </p>
                </div>
                <button
                  onClick={() => router.push('/admin/orden')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 border-2 border-blue-600 transition-all duration-200 uppercase tracking-wide"
                >
                  Ordenar Artículos
                </button>
              </div>
            </div>

            {/* Generar PDF */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Generar Revista HTML
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Crear versión web imprimible de la revista académica completa
                  </p>
                </div>
                <button
                  onClick={() => window.open('/api/generate-html', '_blank')}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-6 border-2 border-red-600 transition-all duration-200 uppercase tracking-wide"
                >
                  Generar HTML
                </button>
              </div>
            </div>

            {/* Ver Colaboradores */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Ver Colaboradores
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Administrar y ver perfiles de otros administradores
                  </p>
                </div>
                <button
                  onClick={() => router.push('/admin/colaboradores')}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-6 border-2 border-purple-600 transition-all duration-200 uppercase tracking-wide"
                >
                  Ver Colaboradores
                </button>
              </div>
            </div>

            {/* Probar Notificaciones */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Pruebas y Verificación del Servidor de Envío de Correos Electrónicos
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Verificar configuración de email para permisos
                  </p>
                </div>
                <button
                  onClick={() => router.push('/admin/test-notificaciones')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 border-2 border-green-600 transition-all duration-200 uppercase tracking-wide"
                >
                  🧪 Probar Notificaciones
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}