'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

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
      const response = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          permisoId: permiso.id,
          tipo: 'recordatorio'
        })
      })

      const data = await response.json()

      if (response.ok && data.exito) {
        showNotification('Recordatorio enviado exitosamente', 'success')
        fetchData() // Recargar datos para actualizar la fecha del último recordatorio
      } else {
        const errorMessage = data.error || 'Error al enviar recordatorio'
        showNotification(errorMessage, 'error')
      }
    } catch (error) {
      console.error('Error sending reminder:', error)
      showNotification('Error al enviar recordatorio', 'error')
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
                  Gestión de Padres y Permisos
                </h1>
                <p className="text-sm text-gray-600">
                  Revista Académica Digital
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
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 border-2 border-red-600 transition-all duration-200 uppercase tracking-wide"
              >
                {showForm ? '✕ Cancelar' : '+ Agregar Estudiante'}
              </button>
            </div>
          </div>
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
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {getGradosUnicos().map((grado) => (
                  <button
                    key={`grado-${grado}`}
                    onClick={() => {
                      setSelectedGrado(selectedGrado === grado ? null : grado)
                      setSelectedCurso(null)
                    }}
                    className={`p-6 bg-white border-2 shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 ${
                      selectedGrado === grado
                        ? 'border-red-600 bg-red-50'
                        : 'border-gray-300 hover:border-red-400'
                    }`}
                  >
                    <div className="text-center">
                      <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-800 font-serif">{grado}°</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {getCursosPorGrado(grado).length} curso{getCursosPorGrado(grado).length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Cursos del grado seleccionado */}
              {selectedGrado && (
                <div className="bg-white border-2 border-gray-300 shadow-lg p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-black font-serif">
                      Cursos del {selectedGrado}° Grado
                    </h3>
                    <div className="w-16 h-1 bg-red-600 mt-2"></div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {getCursosPorGrado(selectedGrado).map((curso) => (
                      <button
                        key={`curso-${selectedGrado}-${curso}`}
                        onClick={() => setSelectedCurso(selectedCurso === curso ? null : curso)}
                        className={`p-4 bg-gray-50 border-2 transition-all duration-200 hover:shadow-md ${
                          selectedCurso === curso
                            ? 'border-red-600 bg-red-100'
                            : 'border-gray-200 hover:border-red-400'
                        }`}
                      >
                        <div className="text-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <h4 className="text-lg font-bold text-gray-800">{selectedGrado}{curso?.toString().padStart(2, '0') || ''}</h4>
                          <p className="text-sm text-gray-600">
                            {getEstudiantesPorGradoYCurso(selectedGrado, curso).length} estudiante{getEstudiantesPorGradoYCurso(selectedGrado, curso).length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Estudiantes del curso seleccionado */}
              {selectedGrado && selectedCurso && (
                <div className="bg-white border-2 border-gray-300 shadow-lg p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-black font-serif">
                      Estudiantes del Curso {selectedGrado}{selectedCurso?.toString().padStart(2, '0') || ''}
                    </h3>
                    <div className="w-16 h-1 bg-red-600 mt-2"></div>
                  </div>

                  <div className="space-y-4">
                    {getEstudiantesPorGradoYCurso(selectedGrado, selectedCurso).map((estudiante) => {
                      const padre = padres.find(p => p.id === estudiante.padre_id)
                      return (
                        <article key={estudiante.id} className="bg-gray-50 border border-gray-200 shadow-sm p-4">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-start space-x-4">
                                <div className="bg-gray-100 p-2 rounded-lg">
                                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                </div>
                                <div className="flex-1">
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <h4 className="text-lg font-bold text-black mb-1 font-serif">{estudiante.nombre}</h4>
                                      <p className="text-sm text-gray-600">
                                        {selectedGrado}° Grado - Curso {selectedCurso?.toString().padStart(2, '0') || ''}
                                      </p>
                                    </div>
                                    <button
                                      onClick={() => startEditingStudent(estudiante)}
                                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-3 border-2 border-blue-600 transition-all duration-200 text-sm flex items-center space-x-1"
                                    >
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                      </svg>
                                      <span>Editar</span>
                                    </button>
                                  </div>
                                  {padre && (
                                    <div className="bg-white p-3 border-l-4 border-red-600">
                                      <h5 className="font-bold text-gray-800 mb-1 text-sm">Acudiente:</h5>
                                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                                        <div>
                                          <span className="font-semibold text-gray-700">Nombre:</span>
                                          <p className="text-gray-600">{padre.nombre}</p>
                                        </div>
                                        <div>
                                          <span className="font-semibold text-gray-700">Email:</span>
                                          <p className="text-gray-600">{padre.email}</p>
                                        </div>
                                        <div>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Permisos pendientes */}
        {permisos.filter(p => p.estado === 'pendiente').length > 0 && (
          <div className="mt-12">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-black mb-2 font-serif">Permisos Pendientes</h2>
              <div className="w-16 h-1 bg-red-600"></div>
            </div>

            <div className="space-y-4">
              {permisos.filter(p => p.estado === 'pendiente').map((permiso) => {
                const padre = padres.find(p => p.id === permiso.padre_id)
                return (
                  <div key={`permiso-${permiso.id}`} className="bg-yellow-50 border-2 border-yellow-600 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                      <div className="flex-1 mb-4 lg:mb-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="bg-yellow-200 p-2 rounded-full">
                            <svg className="w-5 h-5 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                          </div>
                          <span className="font-bold text-yellow-800">Permiso Requerido</span>
                        </div>
                        <p className="text-gray-700 mb-2">
                          <span className="font-semibold">Acudiente:</span> {padre?.nombre}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold">Fecha de envío:</span> {new Date(permiso.fecha_solicitud).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        {permiso.ultimo_recordatorio && (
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
                              <span className="ml-2 text-green-600 font-medium">(Enviado)</span>
                            ) : (
                              <span className="ml-2 text-red-600 font-medium">(Error)</span>
                            )}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => enviarMensajePermiso(permiso)}
                        disabled={sendingReminder === permiso.id}
                        className={`font-bold py-3 px-6 border-2 transition-all duration-200 flex items-center space-x-2 ${
                          sendingReminder === permiso.id
                            ? 'bg-gray-600 border-gray-600 cursor-not-allowed'
                            : 'bg-red-600 hover:bg-red-700 border-red-600'
                        } text-white`}
                      >
                        {sendingReminder === permiso.id ? (
                          <>
                            <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            <span>Enviando...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span>Enviar Recordatorio</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
    </>
  )
}