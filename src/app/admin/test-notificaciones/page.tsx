'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { NotificationSystem, useNotifications } from '@/components/NotificationSystem'

export default function TestNotificacionesPage() {
   const { data: session, status } = useSession()
   const router = useRouter()
   const { notifications, addNotification, removeNotification } = useNotifications()
   const [loading, setLoading] = useState(false)
   const [statusInfo, setStatusInfo] = useState<any>(null)
   const [testResults, setTestResults] = useState<any>(null)
   const [serviceStatus, setServiceStatus] = useState<any>(null)

  const [formData, setFormData] = useState({
    email: '',
    mensaje: 'Esta es una prueba del sistema de notificaciones del Colegio San Francisco IED.'
  })

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    fetchStatus()
    fetchServiceStatus()
  }, [session, status, router])

  const fetchServiceStatus = async () => {
    try {
      const response = await fetch('/api/admin/init-service')
      const data = await response.json()
      setServiceStatus(data)
    } catch (error) {
      setServiceStatus({ success: false, error: 'Error de conexión' })
    }
  }

  const fetchStatus = async () => {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 segundos timeout

      const response = await fetch('/api/admin/test-notificaciones', {
        signal: controller.signal,
        headers: {
          'Cache-Control': 'no-cache'
        }
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setStatusInfo(data)
    } catch (error: any) {
      // Determinar tipo de error
      let errorMessage = 'Error de conexión'
      if (error.name === 'AbortError') {
        errorMessage = 'Timeout - Servidor no responde'
      } else if (error.message.includes('fetch')) {
        errorMessage = 'Error de red - Verificar conexión'
      }

      // En caso de error, actualizar estado con información de error
      setStatusInfo({
        configuracion: {
          email: { smtp_host: 'Error', smtp_user: 'Error', smtp_pass: 'Error' }
        },
        error: errorMessage
      })
    }
  }

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTestResults(null)

    try {
      const response = await fetch('/api/admin/test-notificaciones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()
      setTestResults(data)
    } catch (error) {
      setTestResults({
        error: 'Error de conexión',
        detalles: error instanceof Error ? error.message : 'Error desconocido'
      })
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  return (
    <>
      <NotificationSystem notifications={notifications} onRemove={removeNotification} />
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
                  Centro de Control de Notificaciones
                </h1>
                <p className="text-sm text-gray-600">
                  Verificar estado del servicio y configuración de email para permisos
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200"
              >
                ← Volver al Panel
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-black mb-2 font-serif">
            Centro de Control de Notificaciones
          </h2>
          <div className="w-16 h-1 bg-red-600"></div>
          <p className="text-gray-600 mt-2">
            Monitorea el estado del servicio y realiza pruebas de envío de emails
          </p>
        </div>

        {/* Estado del Servicio Inicializado */}
        <div className="bg-white border-2 border-gray-300 shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-black mb-4 font-serif">🚀 Estado del Servicio de Notificaciones</h3>

          {serviceStatus?.success ? (
            <div className="text-center p-6 bg-green-50 border-2 border-green-200 rounded-lg mb-6">
              <div className="text-6xl mb-4">✅</div>
              <h4 className="text-xl font-bold text-green-800 mb-2">¡Servicio Inicializado!</h4>
              <p className="text-green-700">El servicio se inicializó automáticamente al ingresar al panel de administración</p>
              <div className="mt-4 text-sm text-gray-600">
                <p><strong>Entorno:</strong> {serviceStatus.status?.environment}</p>
                <p><strong>Timestamp:</strong> {new Date(serviceStatus.status?.timestamp).toLocaleString('es-ES')}</p>
              </div>
            </div>
          ) : (
            <div className="text-center p-6 bg-yellow-50 border-2 border-yellow-200 rounded-lg mb-6">
              <div className="text-6xl mb-4">⚠️</div>
              <h4 className="text-xl font-bold text-yellow-800 mb-2">Servicio No Inicializado</h4>
              <p className="text-yellow-700">El servicio no se pudo inicializar automáticamente</p>
              {serviceStatus?.error && (
                <p className="text-red-600 text-sm mt-2">{serviceStatus.error}</p>
              )}
            </div>
          )}
        </div>

        {/* Estado de EmailJS */}
        <div className="bg-white border-2 border-gray-300 shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-black mb-4 font-serif">📧 Estado de EmailJS</h3>

          {statusInfo?.configuracion?.email?.smtp_host && statusInfo.configuracion.email.smtp_host !== 'Error' ? (
            <div className="text-center p-6 bg-green-50 border-2 border-green-200 rounded-lg">
              <div className="text-6xl mb-4">✅</div>
              <h4 className="text-xl font-bold text-green-800 mb-2">¡EmailJS Configurado!</h4>
              <p className="text-green-700">Listo para enviar notificaciones por email</p>
              <div className="mt-4 text-sm text-gray-600">
                <p><strong>SMTP Host:</strong> {statusInfo.configuracion.email.smtp_host}</p>
                <p><strong>Usuario:</strong> {statusInfo.configuracion.email.smtp_user}</p>
              </div>
            </div>
          ) : (
            <div className="text-center p-6 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
              <div className="text-6xl mb-4">⚠️</div>
              <h4 className="text-xl font-bold text-yellow-800 mb-2">EmailJS No Configurado</h4>
              <p className="text-yellow-700 mb-4">
                Configura las variables SMTP_HOST, SMTP_USER y SMTP_PASS en tu archivo .env.local
              </p>
              {statusInfo?.error && (
                <p className="text-red-600 text-sm">{statusInfo.error}</p>
              )}
            </div>
          )}
        </div>

        {/* Formulario de prueba */}
        <div className="bg-white border-2 border-gray-300 shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-black mb-4 font-serif">Enviar Email de Prueba</h3>

          <form onSubmit={handleTest} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                Email de Prueba
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-600 focus:outline-none transition-all duration-200 font-medium"
                placeholder="ejemplo@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                Mensaje de Prueba
              </label>
              <textarea
                value={formData.mensaje}
                onChange={(e) => setFormData({...formData, mensaje: e.target.value})}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-600 focus:outline-none transition-all duration-200 font-medium resize-vertical"
                placeholder="Mensaje de prueba..."
              />
            </div>

            <button
              type="submit"
              disabled={loading || !formData.email.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 border-2 border-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
            >
              {loading ? '📧 Enviando Prueba...' : '📧 Enviar Email de Prueba'}
            </button>
          </form>
        </div>

        {/* Resultados de la prueba */}
        {testResults && (
          <div className="bg-white border-2 border-gray-300 shadow-lg p-6">
            <h3 className="text-xl font-bold text-black mb-4 font-serif">Resultados de la Prueba</h3>

            {testResults.error ? (
              <div className="p-4 bg-red-50 border-2 border-red-200">
                <p className="text-red-800 font-bold">❌ Error en la prueba</p>
                <p className="text-red-700 text-sm mt-1">{testResults.error}</p>
                {testResults.detalles && (
                  <p className="text-red-600 text-xs mt-2">{testResults.detalles}</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {testResults.resultados?.email && (
                  <div className={`p-4 border-2 ${testResults.resultados.email.enviado ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <p className={`font-bold ${testResults.resultados.email.enviado ? 'text-green-800' : 'text-red-800'}`}>
                      {testResults.resultados.email.enviado ? '✅ Email enviado exitosamente' : '❌ Error enviando email'}
                    </p>
                    {testResults.resultados.email.error && (
                      <p className="text-red-700 text-sm mt-1">{testResults.resultados.email.error}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Instrucciones */}
        <div className="bg-blue-50 border-2 border-blue-200 p-6">
          <h3 className="text-lg font-bold text-blue-800 mb-2">📋 Instrucciones de Configuración</h3>
          <div className="text-blue-700 text-sm space-y-2">
            <p><strong>Variables requeridas en .env.local:</strong></p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li><code className="bg-gray-100 px-1 rounded">SMTP_HOST=smtp.gmail.com</code></li>
              <li><code className="bg-gray-100 px-1 rounded">SMTP_PORT=587</code></li>
              <li><code className="bg-gray-100 px-1 rounded">SMTP_USER=tu_email@gmail.com</code></li>
              <li><code className="bg-gray-100 px-1 rounded">SMTP_PASS=tu_contraseña_de_aplicación</code></li>
            </ul>
            <p><strong>Nota:</strong> Para Gmail, usa una "contraseña de aplicación" en lugar de tu contraseña normal.</p>
            <p><strong>Prueba:</strong> Usa esta página para verificar que los emails se envíen correctamente.</p>
          </div>
        </div>
      </main>
    </div>
    </>
  )
}