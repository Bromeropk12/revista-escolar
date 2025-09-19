'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { sendEmail } from '@/lib/email'
import { sendWhatsAppMessage } from '@/lib/whatsapp'

interface Estudiante {
  id: string
  nombre: string
  grado: string
  padre_id: string
}

interface Padre {
  id: string
  nombre: string
  email: string
  whatsapp: string
}

interface Permiso {
  id: string
  articulo_id: string
  padre_id: string
  aprobado: boolean
  fecha_envio: string
}

export default function PadresPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([])
  const [padres, setPadres] = useState<Padre[]>([])
  const [permisos, setPermisos] = useState<Permiso[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    estudianteNombre: '',
    estudianteGrado: '',
    padreNombre: '',
    padreEmail: '',
    padreWhatsapp: ''
  })

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }
    fetchData()
  }, [session, status, router])

  const fetchData = async () => {
    const [estudiantesRes, padresRes, permisosRes] = await Promise.all([
      supabase.from('estudiantes').select('*'),
      supabase.from('padres').select('*'),
      supabase.from('permisos').select('*')
    ])

    setEstudiantes(estudiantesRes.data || [])
    setPadres(padresRes.data || [])
    setPermisos(permisosRes.data || [])
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Crear padre
    const { data: padreData, error: padreError } = await supabase
      .from('padres')
      .insert([{
        nombre: formData.padreNombre,
        email: formData.padreEmail,
        whatsapp: formData.padreWhatsapp
      }])
      .select()
      .single()

    if (padreError) {
      console.error('Error creating padre:', padreError)
      setLoading(false)
      return
    }

    // Crear estudiante
    const { error: estudianteError } = await supabase
      .from('estudiantes')
      .insert([{
        nombre: formData.estudianteNombre,
        grado: formData.estudianteGrado,
        padre_id: padreData.id
      }])

    if (estudianteError) {
      console.error('Error creating estudiante:', estudianteError)
    } else {
      fetchData()
      resetForm()
    }
    setLoading(false)
  }

  const resetForm = () => {
    setFormData({
      estudianteNombre: '',
      estudianteGrado: '',
      padreNombre: '',
      padreEmail: '',
      padreWhatsapp: ''
    })
    setShowForm(false)
  }

  const enviarMensajePermiso = async (permiso: Permiso) => {
    const padre = padres.find(p => p.id === permiso.padre_id)
    if (!padre) return

    const subject = 'Permiso requerido para publicación de artículo'
    const message = `Estimado ${padre.nombre}, se requiere su permiso para publicar un artículo de su hijo/a. Por favor, responda a este mensaje confirmando su aprobación.`

    // Enviar email
    await sendEmail(padre.email, subject, message)

    // Enviar WhatsApp
    await sendWhatsAppMessage(padre.whatsapp, message)
  }

  if (status === 'loading' || loading) {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Padres y Permisos</h1>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
            >
              {showForm ? 'Cancelar' : 'Agregar Estudiante'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {showForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Agregar Estudiante y Padre</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nombre del Estudiante</label>
                  <input
                    type="text"
                    value={formData.estudianteNombre}
                    onChange={(e) => setFormData({...formData, estudianteNombre: e.target.value})}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Grado</label>
                  <input
                    type="text"
                    value={formData.estudianteGrado}
                    onChange={(e) => setFormData({...formData, estudianteGrado: e.target.value})}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nombre del Padre/Madre</label>
                  <input
                    type="text"
                    value={formData.padreNombre}
                    onChange={(e) => setFormData({...formData, padreNombre: e.target.value})}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email del Padre/Madre</label>
                  <input
                    type="email"
                    value={formData.padreEmail}
                    onChange={(e) => setFormData({...formData, padreEmail: e.target.value})}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">WhatsApp del Padre/Madre</label>
                  <input
                    type="tel"
                    value={formData.padreWhatsapp}
                    onChange={(e) => setFormData({...formData, padreWhatsapp: e.target.value})}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                    placeholder="+57 300 123 4567"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
              >
                Agregar
              </button>
            </form>
          </div>
        )}

        {/* Lista de estudiantes y padres */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {estudiantes.map((estudiante) => {
              const padre = padres.find(p => p.id === estudiante.padre_id)
              return (
                <li key={estudiante.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{estudiante.nombre}</h3>
                      <p className="text-sm text-gray-500">Grado: {estudiante.grado}</p>
                      {padre && (
                        <div className="mt-2">
                          <p className="text-sm text-gray-600">Padre/Madre: {padre.nombre}</p>
                          <p className="text-sm text-gray-600">Email: {padre.email}</p>
                          <p className="text-sm text-gray-600">WhatsApp: {padre.whatsapp}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Permisos pendientes */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Permisos Pendientes</h2>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {permisos.filter(p => !p.aprobado).map((permiso) => {
                const padre = padres.find(p => p.id === permiso.padre_id)
                return (
                  <li key={permiso.id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Padre: {padre?.nombre}</p>
                        <p className="text-sm text-gray-500">
                          Fecha envío: {new Date(permiso.fecha_envio).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                      <button
                        onClick={() => enviarMensajePermiso(permiso)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                      >
                        Enviar Recordatorio
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}