'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'

interface Estudiante {
  id: string
  nombre: string
  grado: number
  curso: number
  padre_id: string
}

interface Padre {
  id: string
  nombre: string
  email: string
}

interface Permiso {
  id: string
  articulo_id: string
  padre_id: string
  estado: string
  fecha_solicitud: string
  ultimo_recordatorio?: {
    fecha_envio: string
    tipo: string
    exito: boolean
  } | null
}

export default function PadresPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [padres, setPadres] = useState<Padre[]>([])
  const [permisos, setPermisos] = useState<Permiso[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Estudiante | null>(null)
  const [selectedGrado, setSelectedGrado] = useState<number | null>(null)
  const [selectedCurso, setSelectedCurso] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    estudianteNombre: '',
    estudianteGrado: '',
    estudianteCurso: '',
    padreNombre: '',
    padreEmail: ''
  })
  const [notification, setNotification] = useState<{
    show: boolean
    message: string
    type: 'success' | 'error' | 'info'
  }>({ show: false, message: '', type: 'info' })
  const [sendingReminder, setSendingReminder] = useState<string | null>(null)

  // Funciones helper para organizar datos
  const getGradosUnicos = () => {
    const grados = [...new Set(estudiantes.map(e => e.grado))].sort((a, b) => a - b)
    return grados
  }

  const getCursosPorGrado = (grado: number) => {
    const cursos = estudiantes
      .filter(e => e.grado === grado)
      .map(e => e.curso)
      .filter((curso, index, arr) => arr.indexOf(curso) === index)
      .sort((a, b) => a - b)
    return cursos
  }

  const getEstudiantesPorGradoYCurso = (grado: number, curso: number) => {
    return estudiantes.filter(e => e.grado === grado && e.curso === curso)
  }

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    fetchData()
  }, [session, status, router])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 segundos timeout

      const response = await fetch('/api/admin/padres', {
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Error desconocido' }))
        setError(errorData.error || 'Error al cargar datos')
        setEstudiantes([])
        setPadres([])
        setPermisos([])
        return
      }

      const data = await response.json()
      setEstudiantes(data.estudiantes || [])
      setPadres(data.padres || [])
      setPermisos(data.permisos || [])
      setError(null)
    } catch (error: any) {
      let errorMessage = 'Error de conexión'
      if (error.name === 'AbortError') {
        errorMessage = 'Timeout - Servidor no responde'
      }
      setError(errorMessage)
      setEstudiantes([])
      setPadres([])
      setPermisos([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validaciones
      if (!formData.estudianteNombre.trim()) {
        showNotification('El nombre del estudiante es obligatorio', 'error')
        setLoading(false)
        return
      }

      if (!formData.estudianteGrado.trim()) {
        showNotification('El grado del estudiante es obligatorio', 'error')
        setLoading(false)
        return
      }

      if (!formData.estudianteCurso.trim()) {
        showNotification('El curso del estudiante es obligatorio', 'error')
        setLoading(false)
        return
      }

      if (!formData.padreNombre.trim()) {
        showNotification('El nombre del padre/madre es obligatorio', 'error')
        setLoading(false)
        return
      }

      if (!formData.padreEmail.trim() || !formData.padreEmail.includes('@')) {
        showNotification('Ingrese un email válido para el padre/madre', 'error')
        setLoading(false)
        return
      }

      const isEditing = !!editingStudent
      const method = isEditing ? 'PUT' : 'POST'
      const body = isEditing ? {
        estudianteId: editingStudent.id,
        estudianteNombre: formData.estudianteNombre,
        estudianteGrado: `${formData.estudianteGrado}-${formData.estudianteCurso}`,
        estudianteCurso: formData.estudianteCurso,
        padreNombre: formData.padreNombre,
        padreEmail: formData.padreEmail
      } : {
        estudianteNombre: formData.estudianteNombre,
        estudianteGrado: `${formData.estudianteGrado}-${formData.estudianteCurso}`,
        padreNombre: formData.padreNombre,
        padreEmail: formData.padreEmail
      }

      const response = await fetch('/api/admin/padres', {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (response.ok) {
        const successMessage = isEditing
          ? 'Estudiante actualizado exitosamente'
          : `Estudiante registrado exitosamente${data.padre && !data.padre.created_at ? ' (usando acudiente existente)' : ' con nuevo acudiente'}`
        showNotification(successMessage, 'success')
        fetchData()
        resetForm()
      } else {
        console.error('Error:', data.error)
        showNotification('Error: ' + data.error, 'error')
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      showNotification('Ocurrió un error inesperado. Intente nuevamente.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      estudianteNombre: '',
      estudianteGrado: '',
      estudianteCurso: '',
      padreNombre: '',
      padreEmail: ''
    })
    setShowForm(false)
    setEditingStudent(null)
  }

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ show: true, message, type })
    setTimeout(() => setNotification({ show: false, message: '', type: 'info' }), 5000)
  }

  const startEditingStudent = (estudiante: Estudiante) => {
    const padre = padres.find(p => p.id === estudiante.padre_id)
    if (padre) {
      setEditingStudent(estudiante)
      setFormData({
        estudianteNombre: estudiante.nombre,
        estudianteGrado: `${estudiante.grado}-${estudiante.curso.toString().padStart(2, '0')}`,
        estudianteCurso: estudiante.curso.toString(),
        padreNombre: padre.nombre,
        padreEmail: padre.email
      })
      setShowForm(true)

      // Scroll automático al formulario después de un pequeño delay para asegurar que se renderice
      setTimeout(() => {
        const formElement = document.querySelector('.bg-white.border-2.border-gray-300.shadow-lg.p-8.mb-8')
        if (formElement) {
          formElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          })
        }
      }, 100)
    }
  }

  const enviarMensajePermiso = async (permiso: Permiso) => {
    setSendingReminder(permiso.id)
    try {
      // Si el permiso está rechazado, primero cambiar el estado a pendiente
      if (permiso.estado === 'rechazado') {
        const updateResponse = await fetch(`/api/padres/permisos/${permiso.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            permisoId: permiso.id,
            estado: 'pendiente',
            comentarios: null // Limpiar comentarios al reenviar
          })
        })

        if (!updateResponse.ok) {
          const updateData = await updateResponse.json()
          showNotification('Error al actualizar el estado del permiso: ' + updateData.error, 'error')
          setSendingReminder(null)
          return
        }
      }

      const response = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          permisoId: permiso.id,
          tipo: permiso.estado === 'rechazado' ? 'notificacion_inicial' : 'recordatorio'
        })
      })

      const data = await response.json()

      if (response.ok && data.exito) {
        const message = permiso.estado === 'rechazado'
          ? 'Solicitud reenviada exitosamente'
          : 'Recordatorio enviado exitosamente'
        showNotification(message, 'success')
        fetchData() // Recargar datos para actualizar la fecha del último recordatorio
      } else {
        const errorMessage = data.error || `Error al enviar ${permiso.estado === 'rechazado' ? 'solicitud' : 'recordatorio'}`
        showNotification(errorMessage, 'error')
      }
    } catch (error) {
      console.error('Error sending message:', error)
      showNotification(`Error al enviar ${permiso.estado === 'rechazado' ? 'solicitud' : 'recordatorio'}`, 'error')
    } finally {
      setSendingReminder(null)
    }
  }

  if (status === 'loading' || loading) {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  return (
    <>
      {/* Notificación flotante */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg border-2 transition-all duration-300 transform translate-x-0 ${
          notification.type === 'success' ? 'bg-green-50 border-green-600 text-green-800' :
          notification.type === 'error' ? 'bg-red-50 border-red-600 text-red-800' :
          'bg-blue-50 border-blue-600 text-blue-800'
        }`}>
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${
              notification.type === 'success' ? 'bg-green-200' :
              notification.type === 'error' ? 'bg-red-200' :
              'bg-blue-200'
            }`}>
              {notification.type === 'success' ? (
                <svg className="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : notification.type === 'error' ? (
                <svg className="w-5 h-5 text-red-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>
            <p className="font-medium">{notification.message}</p>
            <button
              onClick={() => setNotification({ show: false, message: '', type: 'info' })}
              className="ml-2 text-gray-500 hover:text-gray-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-white via-red-50 to-white border-b-4 border-red-600 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-50/30 to-transparent"></div>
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
                <div className="absolute -inset-1 bg-gradient-to-r from-red-400 to-red-600 rounded-lg opacity-20 blur"></div>
              </motion.div>
              <div className="border-l-2 border-red-200 pl-6">
                <motion.h1
                  className="text-3xl font-bold text-gray-900 font-serif bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Gestión de Padres y Permisos
                </motion.h1>
                <motion.p
                  className="text-sm text-gray-600 font-medium"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  Sistema de Autorización para Revista Académica Digital
                </motion.p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex items-center space-x-4"
            >
              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
                  backgroundColor: '#4b5563'
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/admin/dashboard')}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-all duration-300 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Panel Principal</span>
              </motion.button>
              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: '0 4px 20px rgba(220, 38, 38, 0.3)',
                  backgroundColor: '#dc2626'
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowForm(!showForm)}
                className="bg-gradient-to-r from-red-600 to-red-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg transition-all duration-300 flex items-center space-x-2 uppercase tracking-wide"
              >
                <motion.span
                  animate={{ rotate: showForm ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {showForm ? '✕' : '+'}
                </motion.span>
                <span>{showForm ? 'Cancelar' : 'Nuevo Estudiante'}</span>
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Mostrar error si existe */}
        {error && (
          <div className="bg-red-50 border-2 border-red-600 p-6 mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-red-200 p-2 rounded-full">
                <svg className="w-6 h-6 text-red-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-800">Error de Conexión</h3>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={fetchData}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 border-2 border-red-600 transition-all duration-200"
              >
                🔄 Reintentar
              </button>
              <button
                onClick={() => setError(null)}
                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200"
              >
                ✕ Ocultar
              </button>
            </div>
          </div>
        )}

        {showForm && (
          <div className="bg-white border-2 border-gray-300 shadow-lg p-8 mb-8">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-black mb-2 font-serif">
                {editingStudent ? 'Editar Estudiante' : 'Agregar Estudiante y Padre'}
              </h2>
              <div className="w-16 h-1 bg-red-600"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Nombre del Estudiante
                  </label>
                  <input
                    type="text"
                    value={formData.estudianteNombre}
                    onChange={(e) => setFormData({...formData, estudianteNombre: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                    placeholder="Ingrese el nombre completo"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Grado Escolar
                  </label>
                  <select
                    value={formData.estudianteGrado}
                    onChange={(e) => setFormData({...formData, estudianteGrado: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                    required
                  >
                    <option value="">Seleccionar grado</option>
                    {Array.from({ length: 11 }, (_, i) => i + 1).map(grado => (
                      <option key={`option-grado-${grado}`} value={grado.toString()}>{grado}°</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Curso
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={formData.estudianteCurso}
                    onChange={(e) => setFormData({...formData, estudianteCurso: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                    placeholder="Ej: 02"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Nombre del Padre/Madre
                  </label>
                  <input
                    type="text"
                    value={formData.padreNombre}
                    onChange={(e) => setFormData({...formData, padreNombre: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                    placeholder="Nombre completo del acudiente"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={formData.padreEmail}
                    onChange={(e) => setFormData({...formData, padreEmail: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                    placeholder="padre@email.com"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 border-2 border-gray-600 transition-all duration-200 uppercase tracking-wide"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 border-2 border-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
                >
                  {loading ? 'Guardando...' : '✨ Agregar Estudiante'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Estructura jerárquica de grados y cursos */}
        <div className="space-y-8">
          {estudiantes.length === 0 ? (
            <div className="bg-white border-2 border-gray-300 p-12 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
              <h3 className="text-xl font-bold text-gray-600 mb-2 font-serif">No hay estudiantes registrados</h3>
              <p className="text-gray-500 mb-6">Aún no se han registrado estudiantes en el sistema.</p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 border-2 border-red-600 transition-all duration-200 uppercase tracking-wide"
              >
                Registrar Primer Estudiante
              </button>
            </div>
          ) : (
            <>
              {/* Grados */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6"
              >
                {getGradosUnicos().map((grado, index) => (
                  <motion.button
                    key={`grado-${grado}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    whileHover={{
                      scale: 1.05,
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                      y: -2
                    }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setSelectedGrado(selectedGrado === grado ? null : grado)
                      setSelectedCurso(null)
                    }}
                    className={`p-6 bg-white border-2 shadow-lg transition-all duration-300 hover:shadow-2xl relative overflow-hidden ${
                      selectedGrado === grado
                        ? 'border-red-600 bg-gradient-to-br from-red-50 to-red-100 shadow-red-200'
                        : 'border-gray-200 hover:border-red-400'
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 opacity-50"></div>
                    <div className="relative text-center">
                      <motion.div
                        className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${
                          selectedGrado === grado
                            ? 'bg-red-100 shadow-md'
                            : 'bg-gradient-to-br from-red-100 to-red-200'
                        }`}
                        whileHover={{ rotate: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <svg className="w-7 h-7 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </motion.div>
                      <motion.h3
                        className="text-3xl font-bold text-gray-800 font-serif mb-2"
                        whileHover={{ scale: 1.1 }}
                      >
                        {grado}°
                      </motion.h3>
                      <motion.p
                        className="text-sm text-gray-600 font-medium"
                        initial={{ opacity: 0.8 }}
                        whileHover={{ opacity: 1 }}
                      >
                        {getCursosPorGrado(grado).length} curso{getCursosPorGrado(grado).length !== 1 ? 's' : ''}
                      </motion.p>
                    </div>
                    {selectedGrado === grado && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-2 right-2 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center"
                      >
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </motion.div>

              {/* Cursos del grado seleccionado */}
              <AnimatePresence>
                {selectedGrado && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: 20 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white border-2 border-gray-200 shadow-xl p-8 rounded-xl"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mb-6"
                    >
                      <h3 className="text-2xl font-bold text-gray-900 font-serif flex items-center">
                        <span className="w-2 h-8 bg-red-600 mr-4 rounded-full"></span>
                        Cursos del {selectedGrado}° Grado
                      </h3>
                      <div className="w-20 h-1 bg-gradient-to-r from-red-600 to-red-400 mt-3 rounded-full"></div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                    >
                      {getCursosPorGrado(selectedGrado).map((curso, index) => (
                        <motion.button
                          key={`curso-${selectedGrado}-${curso}`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          whileHover={{
                            scale: 1.05,
                            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.1)',
                            y: -2
                          }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedCurso(selectedCurso === curso ? null : curso)}
                          className={`p-5 bg-gradient-to-br from-gray-50 to-white border-2 transition-all duration-300 hover:shadow-lg relative overflow-hidden ${
                            selectedCurso === curso
                              ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-blue-200'
                              : 'border-gray-200 hover:border-blue-400'
                          }`}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 opacity-30"></div>
                          <div className="relative text-center">
                            <motion.div
                              className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 ${
                                selectedCurso === curso
                                  ? 'bg-blue-100 shadow-md'
                                  : 'bg-gradient-to-br from-blue-100 to-blue-200'
                              }`}
                              whileHover={{ rotate: 5 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </motion.div>
                            <motion.h4
                              className="text-lg font-bold text-gray-800 mb-1"
                              whileHover={{ scale: 1.05 }}
                            >
                              {selectedGrado}{curso?.toString().padStart(2, '0') || ''}
                            </motion.h4>
                            <motion.p
                              className="text-sm text-gray-600 font-medium"
                              initial={{ opacity: 0.8 }}
                              whileHover={{ opacity: 1 }}
                            >
                              {getEstudiantesPorGradoYCurso(selectedGrado, curso).length} estudiante{getEstudiantesPorGradoYCurso(selectedGrado, curso).length !== 1 ? 's' : ''}
                            </motion.p>
                          </div>
                          {selectedCurso === curso && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-2 right-2 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center"
                            >
                              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </motion.div>
                          )}
                        </motion.button>
                      ))}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Estudiantes del curso seleccionado */}
              <AnimatePresence>
                {selectedGrado && selectedCurso && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: 20 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white border-2 border-gray-200 shadow-xl p-8 rounded-xl"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mb-6"
                    >
                      <h3 className="text-2xl font-bold text-gray-900 font-serif flex items-center">
                        <span className="w-2 h-8 bg-green-600 mr-4 rounded-full"></span>
                        Estudiantes del Curso {selectedGrado}{selectedCurso?.toString().padStart(2, '0') || ''}
                      </h3>
                      <div className="w-20 h-1 bg-gradient-to-r from-green-600 to-green-400 mt-3 rounded-full"></div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="space-y-4"
                    >
                      {getEstudiantesPorGradoYCurso(selectedGrado, selectedCurso).map((estudiante, index) => {
                        const padre = padres.find(p => p.id === estudiante.padre_id)
                        return (
                          <motion.article
                            key={estudiante.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                            whileHover={{ scale: 1.01 }}
                            className="bg-gradient-to-r from-gray-50 to-white border border-gray-200 shadow-sm p-6 rounded-lg hover:shadow-md transition-all duration-300"
                          >
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-start space-x-4">
                                  <motion.div
                                    className="bg-gradient-to-br from-blue-100 to-blue-200 p-3 rounded-xl shadow-sm"
                                    whileHover={{ rotate: 5, scale: 1.1 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                  >
                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                  </motion.div>
                                  <div className="flex-1">
                                    <div className="flex justify-between items-start mb-3">
                                      <div>
                                        <motion.h4
                                          className="text-lg font-bold text-gray-900 mb-1 font-serif"
                                          whileHover={{ scale: 1.02 }}
                                        >
                                          {estudiante.nombre}
                                        </motion.h4>
                                        <p className="text-sm text-gray-600 font-medium">
                                          {selectedGrado}° Grado - Curso {selectedCurso?.toString().padStart(2, '0') || ''}
                                        </p>
                                      </div>
                                      <motion.button
                                        whileHover={{
                                          scale: 1.05,
                                          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                                        }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => startEditingStudent(estudiante)}
                                        className="bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-2 px-4 border-2 border-blue-600 transition-all duration-300 text-sm flex items-center space-x-2 rounded-lg shadow-md"
                                      >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        <span>Editar</span>
                                      </motion.button>
                                    </div>
                                    {padre && (
                                      <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="bg-white p-4 border-l-4 border-green-500 rounded-r-lg shadow-sm"
                                      >
                                        <h5 className="font-bold text-gray-800 mb-2 text-sm flex items-center">
                                          <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                          </svg>
                                          Información del Acudiente
                                        </h5>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                          <div className="bg-gray-50 p-2 rounded">
                                            <span className="font-semibold text-gray-700">Nombre:</span>
                                            <p className="text-gray-800 font-medium">{padre.nombre}</p>
                                          </div>
                                          <div className="bg-gray-50 p-2 rounded">
                                            <span className="font-semibold text-gray-700">Email:</span>
                                            <p className="text-gray-800 font-medium break-all">{padre.email}</p>
                                          </div>
                                        </div>
                                      </motion.div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.article>
                        )
                      })}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        {/* Permisos pendientes y rechazados */}
        {permisos.filter(p => p.estado === 'pendiente' || p.estado === 'rechazado').length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-8"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-3 font-serif flex items-center">
                <span className="w-3 h-10 bg-gradient-to-b from-red-600 to-red-400 mr-4 rounded-full"></span>
                Estado de Permisos
                {permisos.filter(p => p.estado === 'rechazado').length > 0 && (
                  <span className="ml-3 text-sm bg-red-100 text-red-800 px-3 py-1 rounded-full font-medium">
                    {permisos.filter(p => p.estado === 'rechazado').length} rechazado{permisos.filter(p => p.estado === 'rechazado').length !== 1 ? 's' : ''}
                  </span>
                )}
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-red-600 to-red-400 rounded-full"></div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-4"
            >
              {permisos.filter(p => p.estado === 'pendiente' || p.estado === 'rechazado').map((permiso, index) => {
                const padre = padres.find(p => p.id === permiso.padre_id)
                const isRechazado = permiso.estado === 'rechazado'
                return (
                  <motion.div
                    key={`permiso-${permiso.id}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    whileHover={{ scale: 1.01 }}
                    className={`border-2 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 ${
                      isRechazado
                        ? 'bg-gradient-to-r from-red-50 to-red-100 border-red-300'
                        : 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                      <div className="flex-1 mb-4 lg:mb-0">
                        <div className="flex items-center space-x-4 mb-4">
                          <motion.div
                            className={`p-3 rounded-full shadow-md ${isRechazado ? 'bg-red-200' : 'bg-yellow-200'}`}
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          >
                            <svg className={`w-6 h-6 ${isRechazado ? 'text-red-700' : 'text-yellow-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                          </motion.div>
                          <div>
                            <span className={`font-bold text-lg ${isRechazado ? 'text-red-800' : 'text-yellow-800'}`}>
                              {isRechazado ? 'Permiso Rechazado' : 'Permiso Pendiente'}
                            </span>
                            <p className="text-sm text-gray-600 font-medium">
                              Requiere atención inmediata
                            </p>
                          </div>
                        </div>
                        {isRechazado && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-red-100 border border-red-300 p-4 mb-4 rounded-lg"
                          >
                            <p className="text-red-800 text-sm font-medium flex items-center">
                              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                              </svg>
                              Este permiso fue rechazado. Es necesario reenviar la solicitud para obtener la autorización.
                            </p>
                          </motion.div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                          <div className="bg-white p-3 rounded-lg shadow-sm">
                            <p className="text-gray-700 mb-1">
                              <span className="font-semibold text-gray-900">Acudiente:</span>
                            </p>
                            <p className="text-gray-800 font-medium">{padre?.nombre}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg shadow-sm">
                            <p className="text-gray-700 mb-1">
                              <span className="font-semibold text-gray-900">Fecha de envío:</span>
                            </p>
                            <p className="text-gray-800 font-medium">
                              {new Date(permiso.fecha_solicitud).toLocaleDateString('es-ES', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>
                        {permiso.ultimo_recordatorio && (
                          <div className="bg-gray-100 p-3 rounded-lg">
                            <p className="text-sm text-gray-600">
                              <span className="font-semibold">Último recordatorio:</span> {new Date(permiso.ultimo_recordatorio.fecha_envio).toLocaleDateString('es-ES', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                              {permiso.ultimo_recordatorio.exito ? (
                                <span className="ml-2 text-green-600 font-medium">✓ Enviado</span>
                              ) : (
                                <span className="ml-2 text-red-600 font-medium">✗ Error</span>
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col space-y-3 lg:ml-6">
                        <motion.button
                          whileHover={{
                            scale: 1.05,
                            boxShadow: isRechazado
                              ? '0 8px 25px rgba(220, 38, 38, 0.3)'
                              : '0 8px 25px rgba(59, 130, 246, 0.3)'
                          }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => enviarMensajePermiso(permiso)}
                          disabled={sendingReminder === permiso.id}
                          className={`font-bold py-4 px-8 border-2 transition-all duration-300 flex items-center justify-center space-x-2 rounded-lg shadow-lg ${
                            sendingReminder === permiso.id
                              ? 'bg-gray-600 border-gray-600 cursor-not-allowed'
                              : isRechazado
                                ? 'bg-gradient-to-r from-red-600 to-red-700 border-red-600 hover:from-red-700 hover:to-red-800'
                                : 'bg-gradient-to-r from-blue-600 to-blue-700 border-blue-600 hover:from-blue-700 hover:to-blue-800'
                          } text-white`}
                        >
                          {sendingReminder === permiso.id ? (
                            <>
                              <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                              <span>Enviando...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                              </svg>
                              <span className="font-semibold">{isRechazado ? 'Reenviar Solicitud' : 'Enviar Recordatorio'}</span>
                            </>
                          )}
                        </motion.button>
                        {isRechazado && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-xs text-red-600 text-center font-medium bg-red-50 p-2 rounded"
                          >
                            Reenviar para obtener nueva autorización
                          </motion.p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          </motion.div>
        )}
      </main>
    </div>
    </>
  )
}