'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useNotifications } from '@/components/NotificationProvider'

interface GalleryImage {
  id: string
  url: string
  title?: string
  description?: string
}
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface SortableGalleryItemProps {
  image: GalleryImage
  index: number
  isMain: boolean
  onEdit: (image: GalleryImage) => void
  onDelete: (id: string) => void
}

function SortableGalleryItem({ image, index, isMain, onEdit, onDelete }: SortableGalleryItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative bg-white border-2 ${isMain ? 'border-yellow-400 shadow-yellow-200' : 'border-gray-200'} rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 ${isDragging ? 'opacity-50' : ''}`}
    >
      {/* Indicador dorado para imágenes principales */}
      {isMain && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg z-10">
          ⭐ {index + 1}
        </div>
      )}

      <div className="flex items-center space-x-4">
        {/* Imagen */}
        <div className="relative w-20 h-20 flex-shrink-0">
          <Image
            src={image.url}
            alt={image.title || `Imagen ${index + 1}`}
            fill
            className="object-cover rounded-lg"
            unoptimized={image.url.includes('media.canva.com') || image.url.includes('canva.com')}
            onError={(e) => {
              e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDEyTTEyIDEybTEyIDEyIiBzdHJva2U9IiM5Q0E0QUYiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+'
            }}
          />
        </div>

        {/* Información */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 truncate">
            {image.title || `Imagen ${index + 1}`}
          </h3>
          <p className="text-sm text-gray-600 truncate">
            {image.description || 'Sin descripción'}
          </p>
          <p className="text-xs text-gray-500 mt-1 font-mono">
            {image.url.length > 50 ? `${image.url.substring(0, 50)}...` : image.url}
          </p>
        </div>

        {/* Controles */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onEdit(image)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Editar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(image.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Eliminar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
          <div
            {...attributes}
            {...listeners}
            className="p-2 text-gray-400 hover:text-gray-600 cursor-move transition-colors"
            title="Arrastrar para reordenar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function GaleriaAdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { addNotification } = useNotifications()

  const [images, setImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null)
  const [formData, setFormData] = useState({
    url: '',
    title: '',
    description: ''
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'admin') {
      router.push('/admin/login')
      return
    }

    fetchImages()
  }, [session, status, router])

  const fetchImages = async () => {
    try {
      const response = await fetch('/api/gallery')
      const data = await response.json()
      if (response.ok) {
        setImages(data.images)
      } else {
        addNotification('error', 'Error', 'No se pudieron cargar las imágenes')
      }
    } catch (error) {
      addNotification('error', 'Error de conexión', 'No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.url.trim()) {
      addNotification('error', 'Campo requerido', 'La URL de la imagen es obligatoria')
      return
    }

    try {
      const url = editingImage ? `/api/gallery/${editingImage.id}` : '/api/gallery'
      const method = editingImage ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: formData.url.trim(),
          title: formData.title.trim(),
          description: formData.description.trim()
        })
      })

      if (response.ok) {
        addNotification('success', 'Éxito', editingImage ? 'Imagen actualizada' : 'Imagen agregada')
        fetchImages()
        resetForm()
      } else {
        addNotification('error', 'Error', 'No se pudo guardar la imagen')
      }
    } catch (error) {
      addNotification('error', 'Error', 'Error de conexión')
    }
  }

  const handleEdit = (image: GalleryImage) => {
    setEditingImage(image)
    setFormData({
      url: image.url,
      title: image.title || '',
      description: image.description || ''
    })
    setShowForm(true)

    // Scroll automático al formulario
    setTimeout(() => {
      const formElement = document.querySelector('.gallery-form')
      if (formElement) {
        formElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })
      }
    }, 100)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta imagen?')) return

    try {
      const response = await fetch(`/api/gallery/${id}`, { method: 'DELETE' })
      if (response.ok) {
        addNotification('success', 'Éxito', 'Imagen eliminada')
        fetchImages()
      } else {
        addNotification('error', 'Error', 'No se pudo eliminar la imagen')
      }
    } catch (error) {
      addNotification('error', 'Error', 'Error de conexión')
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = images.findIndex((img) => img.id === active.id)
      const newIndex = images.findIndex((img) => img.id === over.id)

      if (oldIndex !== -1 && newIndex !== -1) {
        const newImages = arrayMove(images, oldIndex, newIndex)
        setImages(newImages)

        // Guardar el nuevo orden
        try {
          const response = await fetch('/api/gallery', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ images: newImages })
          })

          if (response.ok) {
            addNotification('success', 'Éxito', 'Orden actualizado')
          } else {
            addNotification('error', 'Error', 'No se pudo guardar el orden')
            // Revertir cambios
            fetchImages()
          }
        } catch (error) {
          addNotification('error', 'Error', 'Error de conexión')
          // Revertir cambios
          fetchImages()
        }
      }
    }
  }

  const resetForm = () => {
    setFormData({ url: '', title: '', description: '' })
    setEditingImage(null)
    setShowForm(false)
  }

  if (status === 'loading' || loading) {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b-4 border-black shadow-lg">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="group inline-flex items-center px-4 py-2 text-gray-700 hover:text-red-600 font-medium rounded-full transition-all duration-200 hover:bg-red-50"
              >
                <svg className="w-5 h-5 mr-2 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Volver al Panel
              </button>
              <div>
                <h1 className="text-2xl font-bold text-black font-serif">
                  Gestión de Galería
                </h1>
                <p className="text-sm text-gray-600">
                  Administra las imágenes de la galería institucional
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-6 border-2 border-yellow-600 transition-all duration-200 uppercase tracking-wide"
            >
              {showForm ? '✕ Cancelar' : '+ Agregar Imagen'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {showForm && (
          <div className="gallery-form bg-white border-2 border-gray-300 shadow-lg p-8 mb-8">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-black mb-2 font-serif">
                {editingImage ? 'Editar Imagen' : 'Nueva Imagen'}
              </h2>
              <div className="w-16 h-1 bg-yellow-600"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  URL de la Imagen *
                </label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({...formData, url: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-yellow-600 focus:outline-none transition-all duration-200 font-medium"
                  placeholder="https://ejemplo.com/imagen.jpg"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Título (Opcional)
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-yellow-600 focus:outline-none transition-all duration-200 font-medium"
                  placeholder="Título descriptivo de la imagen"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Descripción (Opcional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-yellow-600 focus:outline-none transition-all duration-200 font-medium resize-vertical"
                  placeholder="Descripción de la imagen"
                />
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
                  className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-8 border-2 border-yellow-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
                >
                  {editingImage ? '📝 Actualizar' : '✨ Agregar'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white border-2 border-gray-300 shadow-lg p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-black mb-2 font-serif">
              Imágenes de la Galería ({images.length})
            </h2>
            <p className="text-gray-600">
              Las primeras 6 imágenes aparecen en la página principal. Arrastra para reordenar.
            </p>
          </div>

          {images.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-xl font-bold text-gray-600 mb-2">No hay imágenes</h3>
              <p className="text-gray-500 mb-6">Agrega la primera imagen para comenzar.</p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-6 border-2 border-yellow-600 transition-all duration-200 uppercase tracking-wide"
              >
                Agregar Primera Imagen
              </button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={images.map(img => img.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-4">
                  {images.map((image, index) => (
                    <SortableGalleryItem
                      key={image.id}
                      image={image}
                      index={index}
                      isMain={index < 6}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </main>
    </div>
  )
}