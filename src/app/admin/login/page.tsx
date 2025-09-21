'use client'

import { useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [success, setSuccess] = useState('')
  const [notifications, setNotifications] = useState<Array<{id: string, type: 'error' | 'success', message: string}>>([])

  // Login fields
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Register fields
  const [registerName, setRegisterName] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [adminSecret, setAdminSecret] = useState('')

  const router = useRouter()

  // Funciones para manejar notificaciones
  const addNotification = (type: 'error' | 'success', message: string) => {
    const id = Date.now().toString()
    setNotifications(prev => [...prev, { id, type, message }])

    // Auto-remover después de 5 segundos
    setTimeout(() => {
      removeNotification(id)
    }, 5000)
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id))
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setEmailError('')
    setPasswordError('')
    setSuccess('')

    try {
      // Primero verificar las credenciales con la API personalizada
      const verifyResponse = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      })

      const verifyData = await verifyResponse.json()

      if (!verifyResponse.ok) {
        // Mostrar error específico
        if (verifyData.error === 'EMAIL_NOT_FOUND') {
          setEmailError(verifyData.message)
        } else if (verifyData.error === 'INVALID_PASSWORD') {
          setPasswordError(verifyData.message)
        } else {
          setError(verifyData.message || 'Error de autenticación')
        }
        return
      }

      // Si la verificación es exitosa, proceder con NextAuth
      const result = await signIn('credentials', {
        email: loginEmail,
        password: loginPassword,
        redirect: false
      })

      if (result?.error) {
        setError('Error al iniciar sesión con NextAuth')
      } else {
        setSuccess('¡Inicio de sesión exitoso!')
        setTimeout(() => {
          router.push('/admin/dashboard')
        }, 1000)
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Error inesperado al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
          adminSecret: adminSecret
        })
      })

      const data = await response.json()

      if (!response.ok) {
        addNotification('error', data.error || 'Error al crear la cuenta')
      } else {
        addNotification('success', '¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.')
        // Limpiar formulario
        setRegisterName('')
        setRegisterEmail('')
        setRegisterPassword('')
        setAdminSecret('')
        // Cambiar a login después de 2 segundos
        setTimeout(() => {
          setIsLogin(true)
        }, 2000)
      }
    } catch (error) {
      console.error('Registration error:', error)
      addNotification('error', 'Error inesperado al registrarse')
    } finally {
      setLoading(false)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const toggleMode = () => {
    setIsLogin(!isLogin)
    setError('')
    setEmailError('')
    setPasswordError('')
    setSuccess('')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 relative">
      {/* Botón flotante para volver a la página pública */}
      <button
        onClick={() => router.push('/')}
        className="fixed top-6 left-6 z-50 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 px-6 rounded-xl shadow-2xl transition-all duration-300 transform hover:scale-110 hover:shadow-red-500/50 hover:shadow-3xl border-2 border-red-800 group animate-pulse hover:animate-none"
        title="Volver a la Página Pública"
      >
        <div className="flex items-center space-x-3">
          <svg className="w-7 h-7 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-lg tracking-wide">Inicio</span>
        </div>
      </button>

      {/* Notificaciones flotantes */}
      <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-40 space-y-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`max-w-sm p-4 rounded-lg shadow-lg border-2 transition-all duration-300 transform translate-x-full animate-slide-in ${
              notification.type === 'error'
                ? 'bg-red-50 border-red-600 text-red-700'
                : 'bg-green-50 border-green-600 text-green-700'
            }`}
            style={{
              animation: 'slideIn 0.3s ease-out forwards'
            }}
          >
            <div className="flex items-start">
              <div className="flex-shrink-0">
                {notification.type === 'error' ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-bold">{notification.message}</p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => removeNotification(notification.id)}
                  className={`inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    notification.type === 'error'
                      ? 'text-red-500 hover:bg-red-100 focus:ring-red-600'
                      : 'text-green-500 hover:bg-green-100 focus:ring-green-600'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="w-full max-w-md">
        {/* Header - Estilo Periódico */}
        <div className="text-center mb-8">
          <Image
            src="/logo.jpeg"
            alt="Logo Colegio San Francisco IED"
            width={64}
            height={64}
            className="h-16 w-auto mx-auto mb-4 object-contain"
          />
          <h1 className="text-3xl font-bold text-black mb-2 font-serif">
            Revista Académica Digital
          </h1>
          <p className="text-gray-600 font-medium">
            Panel de Administración
          </p>
          <div className="w-16 h-1 bg-red-600 mx-auto mt-4"></div>
        </div>

        {/* Main Card - Estilo Periódico */}
        <div className="bg-white border-2 border-gray-300 shadow-lg overflow-hidden">
          {/* Tab Switcher */}
          <div className="flex border-b-2 border-gray-200">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-4 text-center font-bold text-sm transition-all duration-300 ${
                isLogin
                  ? 'bg-red-600 text-white border-b-2 border-red-600'
                  : 'text-gray-600 hover:text-gray-800 bg-gray-50'
              }`}
            >
              INICIAR SESIÓN
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-4 text-center font-bold text-sm transition-all duration-300 ${
                !isLogin
                  ? 'bg-red-600 text-white border-b-2 border-red-600'
                  : 'text-gray-600 hover:text-gray-800 bg-gray-50'
              }`}
            >
              REGISTRARSE
            </button>
          </div>

          {/* Form Container */}
          <div className="p-8">
            {/* Login Form */}
            <div className={`transition-all duration-500 ${isLogin ? 'block' : 'hidden'}`}>
              <div className="p-8">
                <h2 className="text-2xl font-bold text-black mb-6 text-center font-serif">
                  Acceso Administrativo
                </h2>

                <form onSubmit={handleLogin} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value)
                        setEmailError('') // Limpiar error al cambiar
                      }}
                      className={`w-full px-4 py-3 border-2 bg-white text-gray-800 focus:outline-none transition-all duration-200 font-medium ${
                        emailError ? 'border-red-500 focus:border-red-600' : 'border-gray-300 focus:border-red-600'
                      }`}
                      placeholder="admin@colegiosanfrancisco.edu"
                      autoComplete="username"
                      name="email"
                    />
                    {emailError && (
                      <p className="mt-1 text-sm text-red-600 font-medium">{emailError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value)
                          setPasswordError('') // Limpiar error al cambiar
                        }}
                        className={`w-full px-4 py-3 pr-12 bg-white text-gray-800 focus:outline-none transition-all duration-200 font-medium ${
                          passwordError ? 'border-2 border-red-500 focus:border-red-600' : 'border-2 border-gray-300 focus:border-red-600'
                        }`}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        name="password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {showPassword ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {passwordError && (
                      <p className="mt-1 text-sm text-red-600 font-medium">{passwordError}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-4 border-2 border-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg uppercase tracking-wide"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Accediendo...
                      </div>
                    ) : (
                      'Acceder al Panel'
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Register Form */}
            <div className={`transition-all duration-500 ${!isLogin ? 'block' : 'hidden'}`}>
              <div className="p-8">
                <h2 className="text-2xl font-bold text-black mb-6 text-center font-serif">
                  Registro de Administrador
                </h2>

                <form onSubmit={handleRegister} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                      Nombre Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                      placeholder="Juan Pérez"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                      placeholder="admin@colegiosanfrancisco.edu"
                      autoComplete="username"
                      name="email"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        className="w-full px-4 py-3 pr-12 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                        placeholder="••••••••"
                        minLength={6}
                        autoComplete="new-password"
                        name="password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {showPassword ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                      Clave de Administrador
                    </label>
                    <input
                      type="password"
                      required
                      value={adminSecret}
                      onChange={(e) => setAdminSecret(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                      placeholder="Contraseña especial para registro"
                      autoComplete="off"
                      name="adminSecret"
                    />
                    <p className="text-xs text-gray-600 mt-1 font-medium">
                      Solo administradores autorizados pueden crear cuentas
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-black hover:bg-gray-800 text-white font-bold py-4 px-4 border-2 border-black transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg uppercase tracking-wide"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creando cuenta...
                      </div>
                    ) : (
                      'Crear Cuenta Administrativa'
                    )}
                  </button>
                </form>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 px-8 pb-8">
          <div className="border-t-2 border-gray-300 pt-6">
            <p className="text-gray-600 text-sm font-medium">
              Colegio San Francisco IED
            </p>
            <p className="text-gray-500 text-xs mt-1">
              Programa Talentos - Revista Académica Digital
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}