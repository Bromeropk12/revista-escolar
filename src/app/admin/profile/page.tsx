'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useNotifications } from '@/components/NotificationProvider'

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const { addNotification } = useNotifications()

  const [isEditing, setIsEditing] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  // Form states
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    fecha_nacimiento: '',
    bio: ''
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    // Initialize form data
    setFormData({
      nombre: session.user.nombre || '',
      email: session.user.email || '',
      telefono: session.user.telefono || '',
      fecha_nacimiento: session.user.fecha_nacimiento || '',
      bio: session.user.bio || ''
    })
  }, [session, status, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setPasswordData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const uploadProfilePhoto = async (): Promise<string | null> => {
    if (!selectedFile) return null

    const formDataUpload = new FormData()
    formDataUpload.append('file', selectedFile)
    formDataUpload.append('basePath', 'profile-photos')

    try {
      const response = await fetch('/api/admin/upload-supabase', {
        method: 'POST',
        body: formDataUpload
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al subir imagen')
      }

      const data = await response.json()
      if (!response.ok) throw new Error(data.error)

      return data.url
    } catch (error) {
      console.error('Error uploading photo:', error)
      throw error
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let photoUrl = session?.user.foto_perfil

      // Upload new photo if selected
      if (selectedFile) {
        photoUrl = await uploadProfilePhoto()
      }

      // Update profile
      const response = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          foto_perfil: photoUrl
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al actualizar perfil')
      }

      // Update session
      await update({
        ...session,
        user: {
          ...session!.user,
          ...formData,
          foto_perfil: photoUrl
        }
      })

      addNotification('success', 'Perfil Actualizado', 'Los cambios se han guardado correctamente')
      setIsEditing(false)
      setSelectedFile(null)
      setPreviewUrl(null)

    } catch (error) {
      console.error('Error updating profile:', error)
      addNotification('error', 'Error', error instanceof Error ? error.message : 'Error al actualizar perfil')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      addNotification('error', 'Error', 'Las contraseñas no coinciden')
      return
    }

    if (passwordData.newPassword.length < 6) {
      addNotification('error', 'Error', 'La contraseña debe tener al menos 6 caracteres')
      return
    }

    setPasswordLoading(true)

    try {
      const response = await fetch('/api/admin/profile/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al cambiar contraseña')
      }

      addNotification('success', 'Contraseña Cambiada', 'La contraseña se ha actualizado correctamente')
      setIsChangingPassword(false)
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })

    } catch (error) {
      console.error('Error changing password:', error)
      addNotification('error', 'Error', error instanceof Error ? error.message : 'Error al cambiar contraseña')
    } finally {
      setPasswordLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    )
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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
                  Mi Perfil
                </h1>
                <p className="text-sm text-gray-600">
                  Gestiona tu información personal
                </p>
              </div>
            </div>
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="bg-black hover:bg-gray-800 text-white font-bold py-2 px-4 border-2 border-black transition-all duration-200"
            >
              ← Volver al Panel
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-2 border-gray-300 shadow-lg overflow-hidden"
          >
            <div className="p-8">
              <div className="flex items-center space-x-6">
                {/* Profile Photo */}
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center border-4 border-red-200">
                    {previewUrl || session.user.foto_perfil ? (
                      <Image
                        src={previewUrl || session.user.foto_perfil!}
                        alt="Foto de perfil"
                        width={96}
                        height={96}
                        className="w-24 h-24 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-white font-bold text-3xl">
                        {session.user.nombre?.charAt(0)?.toUpperCase() || 'A'}
                      </span>
                    )}
                  </div>
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full cursor-pointer transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Profile Info */}
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-black font-serif">
                    {session.user.nombre || 'Administrador'}
                  </h2>
                  <p className="text-gray-600">{session.user.email}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Último acceso: {new Date().toLocaleDateString('es-ES')}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 border-2 border-red-600 transition-all duration-200"
                    >
                      Editar Perfil
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setIsEditing(false)
                          setSelectedFile(null)
                          setPreviewUrl(null)
                          setFormData({
                            nombre: session!.user.nombre || '',
                            email: session!.user.email || '',
                            telefono: session!.user.telefono || '',
                            fecha_nacimiento: session!.user.fecha_nacimiento || '',
                            bio: session!.user.bio || ''
                          })
                        }}
                        className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 border-2 border-green-600 transition-all duration-200 disabled:opacity-50"
                      >
                        {loading ? 'Guardando...' : 'Guardar Cambios'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Profile Form */}
          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border-2 border-gray-300 shadow-lg"
            >
              <div className="p-8">
                <h3 className="text-xl font-bold text-black mb-6 font-serif">
                  Información Personal
                </h3>
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Nombre Completo
                      </label>
                      <input
                        type="text"
                        name="nombre"
                        value={formData.nombre}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 focus:border-red-600 focus:outline-none transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 focus:border-red-600 focus:outline-none transition-colors"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Teléfono
                      </label>
                      <input
                        type="tel"
                        name="telefono"
                        value={formData.telefono}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 focus:border-red-600 focus:outline-none transition-colors"
                        placeholder="+57 300 123 4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Fecha de Nacimiento
                      </label>
                      <input
                        type="date"
                        name="fecha_nacimiento"
                        value={formData.fecha_nacimiento}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 focus:border-red-600 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Biografía
                    </label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 focus:border-red-600 focus:outline-none transition-colors"
                      placeholder="Cuéntanos un poco sobre ti..."
                    />
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {/* Change Password Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white border-2 border-gray-300 shadow-lg"
          >
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-black font-serif">
                  Cambiar Contraseña
                </h3>
                <button
                  onClick={() => setIsChangingPassword(!isChangingPassword)}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 border-2 border-red-600 transition-all duration-200"
                >
                  {isChangingPassword ? 'Cancelar' : 'Cambiar Contraseña'}
                </button>
              </div>

              {isChangingPassword && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleChangePassword}
                  className="space-y-6"
                >
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Contraseña Actual
                    </label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-3 border-2 border-gray-300 focus:border-red-600 focus:outline-none transition-colors"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Nueva Contraseña
                      </label>
                      <input
                        type="password"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 focus:border-red-600 focus:outline-none transition-colors"
                        required
                        minLength={6}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">
                        Confirmar Nueva Contraseña
                      </label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 focus:border-red-600 focus:outline-none transition-colors"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 border-2 border-green-600 transition-all duration-200 disabled:opacity-50"
                  >
                    {passwordLoading ? 'Cambiando...' : 'Cambiar Contraseña'}
                  </button>
                </motion.form>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}