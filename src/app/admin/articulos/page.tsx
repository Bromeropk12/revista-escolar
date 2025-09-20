'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { uploadMultipleFiles } from '@/lib/upload'

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[]
  autor: string
  fecha: string
  permiso_padre: boolean
}

export default function ArticulosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [articulos, setArticulos] = useState<Articulo[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingArticulo, setEditingArticulo] = useState<Articulo | null>(null)
  const [formData, setFormData] = useState({
    titulo: '',
    contenido: '',
    seccion: 'portafolios',
    multimedia: [] as File[],
    autor: '',
    permiso_padre: false
  })

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    fetchArticulos()
  }, [session, status, router])

  const fetchArticulos = async () => {
    try {
      const response = await fetch('/api/admin/articulos')
      const data = await response.json()

      console.log('API Response:', response.status, data)

      if (response.ok) {
        const articles = data.articles || []
        console.log('Articles loaded:', articles.length)
        if (articles.length > 0) {
          console.log('First article multimedia:', articles[0].multimedia)
        }
        setArticulos(articles)
      } else {
        console.error('Error fetching articles:', data.error)
        console.error('Full error response:', data)
        setArticulos([])
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      setArticulos([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validaciones
      if (!formData.titulo.trim()) {
        alert('El título es obligatorio')
        setLoading(false)
        return
      }

      if (!formData.contenido.trim()) {
        alert('El contenido es obligatorio')
        setLoading(false)
        return
      }

      if (!formData.autor.trim()) {
        alert('El autor es obligatorio')
        setLoading(false)
        return
      }

      // Validar tamaño de archivos multimedia (máximo 10MB por archivo)
      const maxFileSize = 10 * 1024 * 1024 // 10MB
      for (const file of formData.multimedia) {
        if (file.size > maxFileSize) {
          alert(`El archivo ${file.name} es demasiado grande. Máximo 10MB por archivo.`)
          setLoading(false)
          return
        }
      }

      // Subir multimedia a Firebase y obtener URLs
      let multimediaUrls: string[] = []
      if (formData.multimedia.length > 0) {
        try {
          multimediaUrls = await uploadMultipleFiles(formData.multimedia, `articulos/${Date.now()}`)
        } catch (uploadError) {
          console.error('Error uploading files:', uploadError)
          alert('Error al subir los archivos multimedia. Intente nuevamente.')
          setLoading(false)
          return
        }
      }

      const articuloData = {
        titulo: formData.titulo.trim(),
        contenido: formData.contenido.trim(),
        seccion: formData.seccion,
        multimedia: multimediaUrls,
        autor: formData.autor.trim(),
        fecha: new Date().toISOString(),
        permiso_padre: formData.permiso_padre
      }

      const url = editingArticulo ? `/api/admin/articulos/${editingArticulo.id}` : '/api/admin/articulos'
      const method = editingArticulo ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(articuloData)
      })

      const data = await response.json()

      if (response.ok) {
        alert(editingArticulo ? 'Artículo actualizado exitosamente' : 'Artículo creado exitosamente')
        fetchArticulos()
        resetForm()
      } else {
        console.error('Error saving article:', data.error)
        alert('Error al guardar el artículo: ' + data.error)
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      alert('Ocurrió un error inesperado. Intente nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este artículo?')) {
      try {
        const response = await fetch(`/api/admin/articulos/${id}`, {
          method: 'DELETE'
        })

        const data = await response.json()

        if (response.ok) {
          alert('Artículo eliminado exitosamente')
          fetchArticulos()
        } else {
          console.error('Error deleting article:', data.error)
          alert('Error al eliminar el artículo: ' + data.error)
        }
      } catch (error) {
        console.error('Unexpected error:', error)
        alert('Error inesperado al eliminar el artículo')
      }
    }
  }

  const handleEdit = (articulo: Articulo) => {
    setEditingArticulo(articulo)
    setFormData({
      titulo: articulo.titulo,
      contenido: articulo.contenido,
      seccion: articulo.seccion,
      multimedia: [], // No cargar archivos existentes
      autor: articulo.autor,
      permiso_padre: articulo.permiso_padre
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setFormData({
      titulo: '',
      contenido: '',
      seccion: 'portafolios',
      multimedia: [],
      autor: '',
      permiso_padre: false
    })
    setEditingArticulo(null)
    setShowForm(false)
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
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Artículos</h1>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
            >
              {showForm ? 'Cancelar' : 'Nuevo Artículo'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {showForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingArticulo ? 'Editar Artículo' : 'Nuevo Artículo'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Título</label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData({...formData, titulo: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contenido</label>
                <textarea
                  value={formData.contenido}
                  onChange={(e) => setFormData({...formData, contenido: e.target.value})}
                  rows={4}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sección</label>
                <select
                  value={formData.seccion}
                  onChange={(e) => setFormData({...formData, seccion: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                >
                  <option value="portafolios">Portafolios Estudiantiles</option>
                  <option value="experiencias">Experiencias Pedagógicas</option>
                  <option value="reflexiones">Reflexiones Críticas</option>
                  <option value="creditos">Créditos y Agradecimientos</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Autor</label>
                <input
                  type="text"
                  value={formData.autor}
                  onChange={(e) => setFormData({...formData, autor: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Multimedia</label>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={(e) => setFormData({...formData, multimedia: Array.from(e.target.files || [])})}
                  className="mt-1 block w-full"
                />
              </div>
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.permiso_padre}
                    onChange={(e) => setFormData({...formData, permiso_padre: e.target.checked})}
                    className="mr-2"
                  />
                  Requiere permiso de padres
                </label>
              </div>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
              >
                {editingArticulo ? 'Actualizar' : 'Crear'} Artículo
              </button>
            </form>
          </div>
        )}

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {articulos.map((articulo) => (
              <li key={articulo.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">{articulo.titulo}</h3>
                    <p className="text-sm text-gray-500">Sección: {articulo.seccion}</p>
                    <p className="text-sm text-gray-500">Autor: {articulo.autor}</p>
                    <p className="text-sm text-gray-500">
                      Fecha: {new Date(articulo.fecha).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(articulo)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(articulo.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}