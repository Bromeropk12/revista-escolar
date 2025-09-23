'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { NotificationSystem, useNotifications } from '@/components/NotificationSystem'

export default function DashboardPage() {
   const { data: session, status } = useSession()
   const router = useRouter()
   const { notifications, addNotification, removeNotification } = useNotifications()
   const [stats, setStats] = useState({
     totalArticulos: 0,
     articulosPendientes: 0,
     totalPadres: 0,
     permisosPendientes: 0
   })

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

    // Cargar estadísticas
    const loadStats = async () => {
      try {
        const [articulosRes, padresRes] = await Promise.all([
          fetch('/api/admin/articulos'),
          fetch('/api/admin/padres')
        ])

        if (articulosRes.ok) {
          const articulosData = await articulosRes.json()
          const articulos = articulosData.articles || []
          const articulosPendientes = articulos.filter((a: any) => a.permiso_padre).length

          setStats(prev => ({
            ...prev,
            totalArticulos: articulos.length,
            articulosPendientes
          }))
        }

        if (padresRes.ok) {
          const padresData = await padresRes.json()
          const permisosPendientes = padresData.permisos?.filter((p: any) => p.estado === 'pendiente').length || 0

          setStats(prev => ({
            ...prev,
            totalPadres: padresData.padres?.length || 0,
            permisosPendientes
          }))
        }
      } catch (error) {
        // Silenciar errores de estadísticas
      }
    }

    loadStats()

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
          case 't':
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
    <>
      <NotificationSystem notifications={notifications} onRemove={removeNotification} />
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

            {/* Usuario y Logout */}
            <div className="flex items-center space-x-6">
              <div className="text-right">
                <p className="text-sm text-gray-600">Administrador</p>
                <p className="text-sm font-medium text-black">{session?.user?.email}</p>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/admin/login' })}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 border-2 border-red-600 transition-all duration-200 flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Salir</span>
              </button>
            </div>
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
                <kbd className="px-2 py-1 bg-gray-100 border rounded text-xs">Ctrl+T</kbd>
                <span className="ml-2">Test Notificaciones</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Gestión de Artículos */}
            <div className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="p-8">
                <div className="text-center mb-6">
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4 relative">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {stats.totalArticulos > 0 && (
                      <div className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold">
                        {stats.totalArticulos}
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Gestión de Artículos
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Crear, editar y eliminar artículos de la revista académica
                  </p>
                  {stats.articulosPendientes > 0 && (
                    <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {stats.articulosPendientes} pendiente{stats.articulosPendientes !== 1 ? 's' : ''} de permiso
                    </div>
                  )}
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
                  <div className="bg-gray-100 p-4 rounded-full inline-block mb-4 relative">
                    <svg className="h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {stats.totalPadres > 0 && (
                      <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold">
                        {stats.totalPadres}
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2 font-serif">
                    Gestión de Padres
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Administrar permisos y accesos de los padres de familia
                  </p>
                  {stats.permisosPendientes > 0 && (
                    <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {stats.permisosPendientes} permiso{stats.permisosPendientes !== 1 ? 's' : ''} pendiente{stats.permisosPendientes !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => router.push('/admin/padres')}
                  className="w-full bg-black hover:bg-gray-800 text-white font-bold py-4 px-6 border-2 border-black transition-all duration-200 uppercase tracking-wide"
                >
                  Gestionar Padres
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
                    Probar Notificaciones
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Verificar configuración de email y WhatsApp para permisos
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
    </>
  )
}