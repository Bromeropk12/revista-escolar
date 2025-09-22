'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import QRCode from 'react-qr-code'

export default function TestNotificacionesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [statusInfo, setStatusInfo] = useState<any>(null)
  const [countdown, setCountdown] = useState(0)
  const [testResults, setTestResults] = useState<any>(null)
  const [changingWhatsApp, setChangingWhatsApp] = useState(false)
  const [switchingClient, setSwitchingClient] = useState(false)
  const [initializingWhatsApp, setInitializingWhatsApp] = useState(false)
  const [persistentQr, setPersistentQr] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    email: '',
    whatsapp: '',
    mensaje: 'Esta es una prueba del sistema de notificaciones del Colegio San Francisco IED.'
  })

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    fetchStatus()

    // Actualizar estado cada 1 segundo para el countdown
    const interval = setInterval(fetchStatus, 1000)

    return () => clearInterval(interval)
  }, [session, status, router])

  // Loggear cambios en el estado de WhatsApp (solo en desarrollo)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && statusInfo?.whatsapp) {
      console.log('Estado de WhatsApp:', statusInfo.whatsapp)
    }
  }, [statusInfo])

  const fetchStatus = async () => {
    try {
      console.log('🔍 Consultando estado de WhatsApp...')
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
      console.log('✅ Estado recibido:', data.whatsapp?.status)

      // Actualizar countdown local
      if (data.whatsapp?.countdown !== undefined) {
        setCountdown(data.whatsapp.countdown)
      }

      // Guardar QR si se genera uno nuevo
      if (data.whatsapp?.qr && data.whatsapp.qr !== '' && data.whatsapp.qr !== persistentQr) {
        console.log('📱 Nuevo QR generado, guardando persistentemente')
        setPersistentQr(data.whatsapp.qr)
      }

      setStatusInfo(data)
    } catch (error: any) {
      console.error('❌ Error fetching status:', error.message)

      // Determinar tipo de error
      let errorMessage = 'Error de conexión'
      if (error.name === 'AbortError') {
        errorMessage = 'Timeout - Servidor no responde'
      } else if (error.message.includes('fetch')) {
        errorMessage = 'Error de red - Verificar conexión'
      }

      // En caso de error, actualizar estado con información de error
      setStatusInfo((prev: any) => ({
        whatsapp: {
          status: 'error',
          qr: '',
          countdown: 0,
          message: errorMessage,
          ...prev?.whatsapp
        },
        configuracion: {
          email: { smtp_host: 'Error', smtp_user: 'Error', smtp_pass: 'Error' },
          whatsapp: { disponible: 'Error' }
        }
      }))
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
      console.error('Error testing notifications:', error)
      setTestResults({
        error: 'Error de conexión',
        detalles: error instanceof Error ? error.message : 'Error desconocido'
      })
    } finally {
      setLoading(false)
    }
  }


  const handleInitWhatsApp = async () => {
    setInitializingWhatsApp(true)
    try {
      const response = await fetch('/api/admin/test-notificaciones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'init_whatsapp' })
      })

      const data = await response.json()

      if (response.ok) {
        alert('WhatsApp inicializado correctamente. Espera a que aparezca el código QR...')

        // Esperar un poco y actualizar el estado
        setTimeout(async () => {
          await fetchStatus()
          setInitializingWhatsApp(false)
        }, 3000)
      } else {
        alert('Error al inicializar WhatsApp: ' + (data.error || 'Error desconocido'))
        setInitializingWhatsApp(false)
      }
    } catch (error) {
      console.error('Error initializing WhatsApp:', error)
      alert('Error al inicializar WhatsApp')
      setInitializingWhatsApp(false)
    }
  }

  const handleChangeWhatsApp = async () => {
    setChangingWhatsApp(true)
    // Limpiar QR persistente al cambiar cuenta
    setPersistentQr(null)
    try {
      const response = await fetch('/api/admin/whatsapp/change-account', {
        method: 'POST'
      })

      const data = await response.json()

      if (response.ok) {
        alert('Nueva cuenta de WhatsApp creada. Escanea el nuevo código QR...')

        // Esperar un poco y actualizar el estado
        setTimeout(async () => {
          await fetchStatus()
          setChangingWhatsApp(false)
        }, 3000)
      } else {
        alert('Error al cambiar cuenta: ' + (data.error || 'Error desconocido'))
        setChangingWhatsApp(false)
      }
    } catch (error) {
      console.error('Error changing WhatsApp account:', error)
      alert('Error al cambiar cuenta de WhatsApp')
      setChangingWhatsApp(false)
    }
  }


  if (status === 'loading') {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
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
                  Prueba de Notificaciones
                </h1>
                <p className="text-sm text-gray-600">
                  Revista Académica Digital - Sistema de Permisos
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
            Configuración de Notificaciones
          </h2>
          <div className="w-16 h-1 bg-red-600"></div>
        </div>

        {/* Estado de WhatsApp - Interfaz súper simple */}
        <div className="bg-white border-2 border-gray-300 shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-black mb-4 font-serif">📱 WhatsApp</h3>

          {statusInfo?.whatsapp?.status === 'ready' && (
            <div className="text-center p-6 bg-green-50 border-2 border-green-200 rounded-lg">
              <div className="text-6xl mb-4">✅</div>
              <h4 className="text-xl font-bold text-green-800 mb-2">¡WhatsApp Conectado!</h4>
              <p className="text-green-700">Listo para enviar notificaciones</p>
            </div>
          )}

          {statusInfo?.whatsapp?.status === 'waiting_qr' && (
            <div className="text-center p-6 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <div className="text-6xl mb-4">📱</div>
              <h4 className="text-xl font-bold text-blue-800 mb-2">Escanea el código QR</h4>
              <p className="text-blue-700 mb-4">{statusInfo.whatsapp.message}</p>

              <div className="inline-block p-4 bg-white border-2 border-gray-300 rounded-lg mb-4">
                <QRCode
                  value={persistentQr || statusInfo.whatsapp.qr}
                  size={200}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                />
              </div>

              <div className="text-2xl font-bold text-red-600 mb-2">
                {countdown > 0 ? `${countdown}s` : 'Generando nuevo QR...'}
              </div>
              <p className="text-sm text-gray-600">Abre WhatsApp en tu teléfono → Menú → WhatsApp Web</p>
            </div>
          )}

          {statusInfo?.whatsapp?.status === 'connecting' && (
            <div className="text-center p-6 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
              <div className="text-6xl mb-4">⏳</div>
              <h4 className="text-xl font-bold text-yellow-800 mb-2">Conectando WhatsApp...</h4>
              <p className="text-yellow-700">{statusInfo.whatsapp.message}</p>
            </div>
          )}

          {statusInfo?.whatsapp?.status === 'disconnected' && (
            <div className="text-center p-6 bg-gray-50 border-2 border-gray-200 rounded-lg">
              <div className="text-6xl mb-4">📵</div>
              <h4 className="text-xl font-bold text-gray-800 mb-2">WhatsApp Desconectado</h4>
              <p className="text-gray-700 mb-4">{statusInfo.whatsapp.message}</p>

              <button
                onClick={handleInitWhatsApp}
                disabled={initializingWhatsApp}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 border-2 border-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                {initializingWhatsApp ? '🚀 Conectando...' : '🚀 Conectar WhatsApp'}
              </button>
            </div>
          )}

          {statusInfo?.whatsapp?.status === 'error' && (
            <div className="text-center p-6 bg-red-50 border-2 border-red-200 rounded-lg">
              <div className="text-6xl mb-4">❌</div>
              <h4 className="text-xl font-bold text-red-800 mb-2">Error de Conexión</h4>
              <p className="text-red-700 mb-4">{statusInfo.whatsapp.message}</p>

              <button
                onClick={handleChangeWhatsApp}
                disabled={changingWhatsApp}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 border-2 border-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                {changingWhatsApp ? '🔄 Reseteando...' : '🔄 Resetear y Reconectar'}
              </button>
            </div>
          )}
        </div>

        {/* Formulario de prueba */}
        <div className="bg-white border-2 border-gray-300 shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-black mb-4 font-serif">Enviar Notificación de Prueba</h3>

          <form onSubmit={handleTest} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  WhatsApp de Prueba
                </label>
                <input
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-600 focus:outline-none transition-all duration-200 font-medium"
                  placeholder="3001234567"
                />
              </div>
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
              disabled={loading || (!formData.email && !formData.whatsapp)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 border-2 border-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
            >
              {loading ? '🧪 Enviando Prueba...' : '🧪 Enviar Prueba'}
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
                {testResults.resultados.email && (
                  <div className={`p-4 border-2 ${testResults.resultados.email.enviado ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <p className={`font-bold ${testResults.resultados.email.enviado ? 'text-green-800' : 'text-red-800'}`}>
                      {testResults.resultados.email.enviado ? '✅ Email enviado exitosamente' : '❌ Error enviando email'}
                    </p>
                    {testResults.resultados.email.error && (
                      <p className="text-red-700 text-sm mt-1">{testResults.resultados.email.error}</p>
                    )}
                  </div>
                )}

                {testResults.resultados.whatsapp && (
                  <div className={`p-4 border-2 ${testResults.resultados.whatsapp.enviado ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <p className={`font-bold ${testResults.resultados.whatsapp.enviado ? 'text-green-800' : 'text-red-800'}`}>
                      {testResults.resultados.whatsapp.enviado ? '✅ WhatsApp enviado exitosamente' : '❌ Error enviando WhatsApp'}
                    </p>
                    {testResults.resultados.whatsapp.error && (
                      <p className="text-red-700 text-sm mt-1">{testResults.resultados.whatsapp.error}</p>
                    )}
                    <p className="text-gray-600 text-xs mt-2">
                      Estado WhatsApp: {testResults.resultados.whatsapp.status.ready ? 'Conectado' : 'No listo'}
                    </p>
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
            <p><strong>Email:</strong> Configura las variables SMTP_HOST, SMTP_USER, SMTP_PASS en tu archivo .env</p>
            <p><strong>WhatsApp:</strong> Usa "Nueva Cuenta WhatsApp" para resetear la sesión actual y generar un nuevo código QR.</p>
            <p><strong>Nota:</strong> Para Gmail, usa una "contraseña de aplicación" en lugar de tu contraseña normal.</p>
            <p><strong>Reinicio:</strong> Si WhatsApp se desconecta o hay problemas, usa "Nueva Cuenta" para limpiar archivos y reinicializar.</p>
          </div>
        </div>
      </main>
    </div>
  )
}