'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { uploadMultipleFiles } from '@/lib/upload'
import Image from 'next/image'
import { useNotifications, showConfirm } from '@/components/NotificationProvider'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Estudiante {
  id: string
  nombre: string
  grado: number
  curso: number
  padre?: {
    nombre: string
    email: string
  }
}

interface Articulo {
  id: string
  titulo: string
  contenido: string
  seccion: string
  multimedia: string[] | null
  autor: string
  fecha: string
  permiso_padre: boolean
  estudiantes?: {
    estudiante_id: string
    estudiante: Estudiante
  }[]
}

interface FormData {
  titulo: string
  contenido: string
  seccion: string
  multimedia: File[]
  multimediaExistentes: string[]
  autor: string
  permiso_padre: boolean
  estudiantes: string[]
  canvaEmbed: string
}

interface SortableItemProps {
  id: string
  media: string
  index: number
  onRemove: (index: number) => void
}

function SortableItem({ id, media, index, onRemove }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isImage = media.match(/\.(jpg|jpeg|png|gif|webp)$/i)
  const isVideo = media.match(/\.(mp4|webm|ogg|avi|mov)$/i)
  const isCanvaEmbed = media.includes('<iframe') && media.includes('canva.com')
  const isFileUrl = media.startsWith('http://') || media.startsWith('https://')

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative border-2 border-gray-200 p-2 bg-white rounded-lg cursor-move hover:border-blue-300 transition-colors"
    >
      {/* Drag handle - separate from the content */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-1 left-1 w-4 h-4 bg-gray-400 rounded cursor-move opacity-50 hover:opacity-100"
        title="Arrastrar para reordenar"
      />
      {isImage ? (
        <Image
          src={media}
          alt={`Media ${index + 1}`}
          width={100}
          height={100}
          className="w-full h-20 object-cover rounded"
          unoptimized
        />
      ) : isVideo ? (
        <div className="w-full h-20 bg-gray-200 flex items-center justify-center rounded">
          <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
      ) : isCanvaEmbed ? (
        <div className="w-full h-20 bg-blue-50 flex items-center justify-center rounded border border-blue-200">
          <div className="text-center">
            <svg className="w-6 h-6 text-blue-600 mx-auto mb-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <span className="text-xs text-blue-700 font-medium">Canva</span>
          </div>
        </div>
      ) : isFileUrl ? (
        <div className="w-full h-20 bg-green-50 flex items-center justify-center rounded border border-green-200">
          <div className="text-center">
            <svg className="w-6 h-6 text-green-600 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-xs text-green-700 font-medium">Archivo</span>
          </div>
        </div>
      ) : (
        <div className="w-full h-20 bg-gray-50 flex items-center justify-center rounded border border-gray-200">
          <div className="text-center">
            <svg className="w-6 h-6 text-gray-500 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-xs text-gray-600 font-medium">Contenido</span>
          </div>
        </div>
      )}
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onRemove(index)
        }}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-700 z-10 cursor-pointer select-none"
        style={{ touchAction: 'none' }}
      >
        ×
      </button>
      <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-1 py-0.5 rounded">
        {index + 1}
      </div>
    </div>
  )
}

export default function ArticulosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { notifications, addNotification, removeNotification } = useNotifications()

  // Estados principales
  const [articulos, setArticulos] = useState<Articulo[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingArticulo, setEditingArticulo] = useState<Articulo | null>(null)

  // Estados para selección de estudiantes
  const [grados, setGrados] = useState<number[]>([])
  const [cursos, setCursos] = useState<number[]>([])
  const [estudiantesDisponibles, setEstudiantesDisponibles] = useState<Estudiante[]>([])
  const [gradoSeleccionado, setGradoSeleccionado] = useState<number | null>(null)
  const [cursoSeleccionado, setCursoSeleccionado] = useState<number | null>(null)
  const [estudiantesSeleccionados, setEstudiantesSeleccionados] = useState<Estudiante[]>([])

  // Estado del formulario
  const [formData, setFormData] = useState<FormData>({
    titulo: '',
    contenido: '',
    seccion: 'portafolios',
    multimedia: [],
    multimediaExistentes: [],
    autor: '',
    permiso_padre: false,
    estudiantes: [],
    canvaEmbed: ''
  })

  // Sensores para drag and drop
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

    fetchArticulos()
    fetchGrados()
  }, [session, status, router])

  const fetchArticulos = async () => {
    try {
      const response = await fetch('/api/admin/articulos')
      const data = await response.json()

      if (response.ok) {
        setArticulos(data.articles || [])
      } else {
        addNotification('error', 'Error al Cargar Artículos', data.error || 'No se pudieron cargar los artículos')
        setArticulos([])
      }
    } catch (error) {
      addNotification('error', 'Error de Conexión', 'No se pudo conectar con el servidor')
      setArticulos([])
    } finally {
      setLoading(false)
    }
  }

  const fetchGrados = async () => {
    try {
      const response = await fetch('/api/admin/estudiantes?action=grados')
      const data = await response.json()
      if (response.ok) {
        setGrados(data.grados || [])
      }
    } catch (error) {
      addNotification('error', 'Error al Cargar Grados', 'No se pudieron cargar los grados disponibles')
    }
  }

  const fetchCursos = async (grado: number) => {
    try {
      const response = await fetch(`/api/admin/estudiantes?action=cursos&grado=${grado}`)
      const data = await response.json()
      if (response.ok) {
        setCursos(data.cursos || [])
      }
    } catch (error) {
      addNotification('error', 'Error al Cargar Cursos', 'No se pudieron cargar los cursos disponibles')
    }
  }

  const fetchEstudiantes = async (grado: number, curso: number) => {
    try {
      const response = await fetch(`/api/admin/estudiantes?grado=${grado}&curso=${curso}`)
      const data = await response.json()
      if (response.ok) {
        setEstudiantesDisponibles(data.estudiantes || [])
      }
    } catch (error) {
      addNotification('error', 'Error al Cargar Estudiantes', 'No se pudieron cargar los estudiantes disponibles')
    }
  }

  const handleGradoChange = async (grado: number) => {
    setGradoSeleccionado(grado)
    setCursoSeleccionado(null)
    setCursos([])
    setEstudiantesDisponibles([])
    await fetchCursos(grado)
  }

  // Función para extraer el path del archivo de la URL de Supabase
  const extractFilePathFromUrl = (url: string): string | null => {
    try {
      // Verificar que sea una URL válida
      if (!url || typeof url !== 'string') {
        return null
      }

      // URL típica: https://[project].supabase.co/storage/v1/object/public/files/articulos/1234567890-imagen.jpg
      const urlParts = url.split('/storage/v1/object/public/files/')
      if (urlParts.length === 2 && urlParts[1]) {
        return urlParts[1]
      }

      // Intentar con el patrón alternativo
      const altPattern = url.split('/storage/v1/object/public/')
      if (altPattern.length === 2 && altPattern[1]) {
        return altPattern[1]
      }

      return null
    } catch (error) {
      console.error('Error extracting file path from URL:', error)
      return null
    }
  }

  // Función para eliminar archivo del storage
  const deleteFileFromStorage = async (fileUrl: string): Promise<boolean> => {
    try {
      // Verificar que sea una URL válida de Supabase
      if (!fileUrl || typeof fileUrl !== 'string' || !fileUrl.includes('supabase.co')) {
        console.warn('Invalid Supabase URL provided:', fileUrl)
        return false
      }

      const filePath = extractFilePathFromUrl(fileUrl)
      if (!filePath) {
        console.error('Could not extract file path from Supabase URL:', fileUrl)
        addNotification('error', 'Error al Procesar URL', 'La URL del archivo no es válida')
        return false
      }

      const response = await fetch('/api/admin/delete-file', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filePath })
      })

      const data = await response.json()

      if (response.ok) {
        console.log('File deleted successfully:', filePath)
        return true
      } else {
        console.error('Error deleting file:', data.error)
        addNotification('error', 'Error al Eliminar Archivo', data.error || 'No se pudo eliminar el archivo del storage')
        return false
      }
    } catch (error) {
      console.error('Error deleting file from storage:', error)
      addNotification('error', 'Error Inesperado', 'Error al eliminar el archivo del storage')
      return false
    }
  }

  const handleCursoChange = async (curso: number) => {
    setCursoSeleccionado(curso)
    setEstudiantesDisponibles([])
    if (gradoSeleccionado) {
      await fetchEstudiantes(gradoSeleccionado, curso)
    }
  }

  const handleAgregarEstudiante = (estudiante: Estudiante) => {
    if (!estudiantesSeleccionados.find(e => e.id === estudiante.id)) {
      setEstudiantesSeleccionados([...estudiantesSeleccionados, estudiante])
      setFormData({
        ...formData,
        estudiantes: [...formData.estudiantes, estudiante.id]
      })
    }
  }

  const handleRemoverEstudiante = (estudianteId: string) => {
    setEstudiantesSeleccionados(estudiantesSeleccionados.filter(e => e.id !== estudianteId))
    setFormData({
      ...formData,
      estudiantes: formData.estudiantes.filter(id => id !== estudianteId)
    })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = formData.multimediaExistentes.findIndex((_, index) => `media-${index}` === active.id)
      const newIndex = formData.multimediaExistentes.findIndex((_, index) => `media-${index}` === over.id)

      if (oldIndex !== -1 && newIndex !== -1) {
        const newMultimediaExistentes = arrayMove(formData.multimediaExistentes, oldIndex, newIndex)
        setFormData({
          ...formData,
          multimediaExistentes: newMultimediaExistentes
        })
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validaciones
      if (!formData.titulo.trim()) {
        addNotification('error', 'Campo Obligatorio', 'El título es obligatorio')
        setLoading(false)
        return
      }

      if (!formData.contenido.trim()) {
        addNotification('error', 'Campo Obligatorio', 'El contenido es obligatorio')
        setLoading(false)
        return
      }

      if (!formData.autor.trim()) {
        addNotification('error', 'Campo Obligatorio', 'El autor es obligatorio')
        setLoading(false)
        return
      }

      // Combinar multimedia existente con nuevos archivos y embed de Canva
      let multimediaFinal: string[] = [...formData.multimediaExistentes]

      // Agregar embed de Canva si existe (disponible para todas las secciones)
      if (formData.canvaEmbed.trim()) {
        multimediaFinal.push(formData.canvaEmbed.trim())
      }

      // Contar imágenes y vídeos existentes (excluyendo embeds)
      const imagenesExistentes = multimediaFinal.filter(url => url.match(/\.(jpg|jpeg|png|gif|webp)$/i)).length
      const videosExistentes = multimediaFinal.filter(url => url.match(/\.(mp4|webm|ogg|avi|mov)$/i)).length

      // Contar imágenes y vídeos nuevos
      const imagenesNuevas = formData.multimedia.filter(file => file.type.startsWith('image/')).length
      const videosNuevos = formData.multimedia.filter(file => file.type.startsWith('video/')).length

      // Validar límites: máximo 2 imágenes + 1 vídeo
      const totalImagenes = imagenesExistentes + imagenesNuevas
      const totalVideos = videosExistentes + videosNuevos

      if (totalImagenes > 2) {
        addNotification('warning', 'Límite de Imágenes Excedido', `No puedes tener más de 2 imágenes. Actualmente tienes ${imagenesExistentes} y estás intentando agregar ${imagenesNuevas}.`)
        setLoading(false)
        return
      }

      if (totalVideos > 1) {
        addNotification('warning', 'Límite de Videos Excedido', `No puedes tener más de 1 vídeo. Actualmente tienes ${videosExistentes} y estás intentando agregar ${videosNuevos}.`)
        setLoading(false)
        return
      }

      if (totalImagenes + totalVideos > 3) {
        addNotification('warning', 'Límite Total Excedido', `No puedes tener más de 3 archivos multimedia en total (2 imágenes + 1 vídeo máximo).`)
        setLoading(false)
        return
      }

      // Validar tamaño de archivos multimedia (máximo 10MB por archivo)
      const maxFileSize = 10 * 1024 * 1024 // 10MB
      for (const file of formData.multimedia) {
        if (file.size > maxFileSize) {
          addNotification('error', 'Archivo Demasiado Grande', `El archivo ${file.name} es demasiado grande. Máximo 10MB por archivo.`)
          setLoading(false)
          return
        }
      }

      // Subir nuevos archivos multimedia y obtener URLs
      if (formData.multimedia.length > 0) {
        try {
          const nuevasUrls = await uploadMultipleFiles(formData.multimedia, `articulos/${Date.now()}`)
          multimediaFinal = [...multimediaFinal, ...nuevasUrls]
        } catch (uploadError) {
          addNotification('error', 'Error al Subir Archivos', 'Error al subir los archivos multimedia. Intente nuevamente.')
          setLoading(false)
          return
        }
      }

      const articuloData = {
        titulo: formData.titulo.trim(),
        contenido: formData.contenido.trim(),
        seccion: formData.seccion,
        multimedia: multimediaFinal,
        autor: formData.autor.trim(),
        fecha: new Date().toISOString(),
        permiso_padre: formData.permiso_padre,
        estudiantes: formData.permiso_padre ? formData.estudiantes : []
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
        addNotification('success', 'Artículo Guardado', editingArticulo ? 'Artículo actualizado exitosamente' : 'Artículo creado exitosamente')
        fetchArticulos()
        resetForm()
      } else {
        // Mostrar error de validación como advertencia, no como error en consola
        if (data.error.includes('estudiante') || data.error.includes('permiso')) {
          addNotification('warning', 'Advertencia', data.error)
        } else {
          addNotification('error', 'Error al Guardar', data.error)
        }
      }
    } catch (error) {
      addNotification('error', 'Error Inesperado', 'Ocurrió un error inesperado. Intente nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = await showConfirm(
      '¿Estás seguro de eliminar este artículo? Esta acción no se puede deshacer.',
      async () => {
        try {
          const response = await fetch(`/api/admin/articulos/${id}`, {
            method: 'DELETE'
          })

          const data = await response.json()

          if (response.ok) {
            addNotification('success', 'Artículo Eliminado', 'El artículo ha sido eliminado exitosamente')
            fetchArticulos()
          } else {
            addNotification('error', 'Error al Eliminar', data.error)
          }
        } catch (error) {
          addNotification('error', 'Error Inesperado', 'Error inesperado al eliminar el artículo')
        }
      }
    )
  }

  const handleEdit = (articulo: Articulo) => {
    setEditingArticulo(articulo)
    // Buscar si hay un embed de Canva en multimedia
    const canvaEmbed = articulo.multimedia?.find(item => item.includes('<iframe') && item.includes('canva.com')) || ''
    setFormData({
      titulo: articulo.titulo,
      contenido: articulo.contenido,
      seccion: articulo.seccion,
      multimedia: [], // Archivos nuevos, mantenerá los existentes
      multimediaExistentes: articulo.multimedia?.filter(item => !item.includes('<iframe') || !item.includes('canva.com')) || [], // URLs existentes sin el embed
      autor: articulo.autor,
      permiso_padre: articulo.permiso_padre,
      estudiantes: articulo.estudiantes?.map((ae) => ae.estudiante_id) || [],
      canvaEmbed: canvaEmbed
    })
    setShowForm(true)

    // Si hay estudiantes asociados, cargarlos para mostrar
    if (articulo.estudiantes && articulo.estudiantes.length > 0) {
      setEstudiantesSeleccionados(articulo.estudiantes.map((ae) => ae.estudiante))
    } else {
      setEstudiantesSeleccionados([])
    }

    // Scroll automático hacia arriba donde está el formulario
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }, 100) // Pequeño delay para asegurar que el formulario se renderice
  }

  const resetForm = () => {
    setFormData({
      titulo: '',
      contenido: '',
      seccion: 'portafolios',
      multimedia: [],
      multimediaExistentes: [],
      autor: '',
      permiso_padre: false,
      estudiantes: [],
      canvaEmbed: ''
    })
    setEditingArticulo(null)
    setShowForm(false)
    setGradoSeleccionado(null)
    setCursoSeleccionado(null)
    setEstudiantesSeleccionados([])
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
              <Image
                src="/logo.jpeg"
                alt="Logo Colegio San Francisco IED"
                width={48}
                height={48}
                className="h-12 w-auto object-contain"
              />
              <div>
                <h1 className="text-2xl font-bold text-black font-serif">
                  Gestión de Artículos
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
                {showForm ? '✕ Cancelar' : '+ Nuevo Artículo'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {showForm && (
          <div className="bg-white border-2 border-gray-300 shadow-lg p-8 mb-8">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-black mb-2 font-serif">
                {editingArticulo ? 'Editar Artículo' : 'Nuevo Artículo'}
              </h2>
              <div className="w-16 h-1 bg-red-600"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Título del Artículo
                  </label>
                  <input
                    type="text"
                    value={formData.titulo}
                    onChange={(e) => setFormData({...formData, titulo: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                    placeholder="Ingrese el título del artículo"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Autor
                  </label>
                  <input
                    type="text"
                    value={formData.autor}
                    onChange={(e) => setFormData({...formData, autor: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                    placeholder="Nombre del autor"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Sección de la Revista
                </label>
                <select
                  value={formData.seccion}
                  onChange={(e) => setFormData({...formData, seccion: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium"
                >
                  <option value="portafolios">📚 Portafolios Estudiantiles</option>
                  <option value="experiencias">🎓 Experiencias Pedagógicas</option>
                  <option value="reflexiones">💭 Reflexiones Críticas</option>
                  <option value="creditos">🙏 Créditos y Agradecimientos</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Contenido del Artículo
                </label>
                <textarea
                  value={formData.contenido}
                  onChange={(e) => setFormData({...formData, contenido: e.target.value})}
                  rows={8}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium resize-vertical"
                  placeholder="Escriba el contenido del artículo aquí..."
                  required
                />
              </div>

              {/* Campo de embed de Canva - disponible para todas las secciones */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Contenido de Canva (Opcional)
                </label>
                <textarea
                  value={formData.canvaEmbed}
                  onChange={(e) => setFormData({...formData, canvaEmbed: e.target.value})}
                  rows={6}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 font-medium resize-vertical font-mono text-sm"
                  placeholder="Pega aquí el código de embed completo de Canva (incluyendo <div> e <iframe>)..."
                />
                <p className="text-xs text-gray-600 mt-1">
                  Copia y pega el código HTML completo que exportas desde Canva. El embed se mostrará automáticamente en el artículo.
                </p>
              </div>

              {/* Mostrar multimedia existente al editar */}
              {editingArticulo && formData.multimediaExistentes.length > 0 && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                    Multimedia Existente (arrastra para reordenar)
                  </label>
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={formData.multimediaExistentes.map((_, index) => `media-${index}`)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                        {formData.multimediaExistentes.map((media, index) => (
                          <SortableItem
                            key={`media-${index}`}
                            id={`media-${index}`}
                            media={media}
                            index={index}
                            onRemove={async (indexToRemove) => {
                              const mediaToRemove = formData.multimediaExistentes[indexToRemove]

                              // Verificar si es un embed de Canva (contiene HTML con iframe)
                              const isCanvaEmbed = mediaToRemove.includes('<iframe') && mediaToRemove.includes('canva.com')

                              // Verificar si es una URL de archivo (contiene protocolo http/https)
                              const isFileUrl = mediaToRemove.startsWith('http://') || mediaToRemove.startsWith('https://')

                              if (isCanvaEmbed) {
                                // Para embeds de Canva, solo remover del array sin confirmación
                                const nuevasExistentes = formData.multimediaExistentes.filter((_, i) => i !== indexToRemove)
                                setFormData({...formData, multimediaExistentes: nuevasExistentes})
                                addNotification('success', 'Embed Removido', 'El embed de Canva ha sido removido del artículo')
                              } else if (isFileUrl) {
                                // Solo mostrar confirmación para archivos reales en URLs
                                const confirmed = await showConfirm(
                                  '¿Estás seguro de eliminar este archivo multimedia? Esta acción también lo eliminará permanentemente del storage.',
                                  async () => {
                                    // Intentar eliminar del storage primero
                                    const deleted = await deleteFileFromStorage(mediaToRemove)
                                    if (deleted) {
                                      // Solo remover del array si se eliminó del storage
                                      const nuevasExistentes = formData.multimediaExistentes.filter((_, i) => i !== indexToRemove)
                                      setFormData({...formData, multimediaExistentes: nuevasExistentes})
                                      addNotification('success', 'Archivo Eliminado', 'El archivo ha sido eliminado exitosamente del storage')
                                    }
                                  }
                                )
                              } else {
                                // Para contenido que no es ni Canva ni URL (fallback)
                                const confirmed = await showConfirm(
                                  '¿Estás seguro de eliminar este elemento multimedia?',
                                  () => {
                                    const nuevasExistentes = formData.multimediaExistentes.filter((_, i) => i !== indexToRemove)
                                    setFormData({...formData, multimediaExistentes: nuevasExistentes})
                                    addNotification('success', 'Elemento Removido', 'El elemento multimedia ha sido removido del artículo')
                                  }
                                )
                              }
                            }}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  Agregar Archivos Multimedia (Imágenes/Videos)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={(e) => setFormData({...formData, multimedia: Array.from(e.target.files || [])})}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-red-600 focus:outline-none transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-gray-100 file:text-gray-700 file:font-medium hover:file:bg-gray-200"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Formatos permitidos: JPG, PNG, GIF, MP4, WebM. Máximo 10MB por archivo. Límite: 2 imágenes + 1 vídeo máximo.
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Archivos actuales: {formData.multimediaExistentes.length + formData.multimedia.length}/3 (máx 2 imágenes + 1 vídeo)
                </p>
              </div>

              <div className="bg-gray-50 p-4 border-2 border-gray-200">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.permiso_padre}
                    onChange={(e) => setFormData({...formData, permiso_padre: e.target.checked})}
                    className="mr-3 w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                  />
                  <span className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                    Requiere permiso de padres para ser publicado
                  </span>
                </label>
              </div>

              {/* Formulario de selección de estudiantes - solo visible si permiso_padre está activado */}
              {formData.permiso_padre && (
                <div className="bg-blue-50 p-6 border-2 border-blue-200 space-y-4">
                  <h3 className="text-lg font-bold text-blue-800 uppercase tracking-wide">
                    Seleccionar Estudiantes
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                        Grado
                      </label>
                      <select
                        value={gradoSeleccionado || ''}
                        onChange={(e) => handleGradoChange(parseInt(e.target.value))}
                        className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-600 focus:outline-none transition-all duration-200 font-medium"
                      >
                        <option value="">Seleccionar grado</option>
                        {grados.map((grado) => (
                          <option key={grado} value={grado}>
                            {grado}° Grado
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                        Curso
                      </label>
                      <select
                        value={cursoSeleccionado || ''}
                        onChange={(e) => handleCursoChange(parseInt(e.target.value))}
                        disabled={!gradoSeleccionado}
                        className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-600 focus:outline-none transition-all duration-200 font-medium disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        <option value="">Seleccionar curso</option>
                        {cursos.map((curso) => (
                          <option key={curso} value={curso}>
                            Curso {curso}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                        Estudiantes Disponibles
                      </label>
                      <select
                        onChange={(e) => {
                          const estudianteId = e.target.value
                          const estudiante = estudiantesDisponibles.find(e => e.id === estudianteId)
                          if (estudiante) {
                            handleAgregarEstudiante(estudiante)
                          }
                          e.target.value = ''
                        }}
                        disabled={!cursoSeleccionado}
                        className="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-800 focus:border-blue-600 focus:outline-none transition-all duration-200 font-medium disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        <option value="">Agregar estudiante</option>
                        {estudiantesDisponibles
                          .filter(e => !estudiantesSeleccionados.find(se => se.id === e.id))
                          .map((estudiante) => (
                          <option key={estudiante.id} value={estudiante.id}>
                            {estudiante.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Lista de estudiantes seleccionados */}
                  {estudiantesSeleccionados.length > 0 && (
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                        Estudiantes Relacionados ({estudiantesSeleccionados.length})
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {estudiantesSeleccionados.map((estudiante) => (
                          <div key={estudiante.id} className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                </div>
                                <div>
                                  <h4 className="font-bold text-gray-800 text-sm">{estudiante.nombre}</h4>
                                  <p className="text-xs text-gray-600">
                                    {estudiante.grado}°{estudiante.curso}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoverEstudiante(estudiante.id)}
                                className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors"
                                title="Desenlazar estudiante"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                            <div className="border-t border-gray-100 pt-3">
                              <div className="flex items-center space-x-2">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span className="text-xs text-gray-600 font-medium">Acudiente:</span>
                              </div>
                              <p className="text-xs text-gray-700 mt-1">{estudiante.padre?.nombre || 'No especificado'}</p>
                              {estudiante.padre?.email && (
                                <p className="text-xs text-blue-600 mt-1">{estudiante.padre.email}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 text-xs text-gray-500 text-center">
                        Haz clic en la X para desenlazar un estudiante de este artículo
                      </div>
                    </div>
                  )}
                </div>
              )}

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
                  {loading ? 'Guardando...' : (editingArticulo ? '📝 Actualizar Artículo' : '✨ Crear Artículo')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de Artículos */}
        <div className="space-y-4">
          {articulos.length === 0 ? (
            <div className="bg-white border-2 border-gray-300 p-12 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-xl font-bold text-gray-600 mb-2 font-serif">No hay artículos</h3>
              <p className="text-gray-500 mb-6">Aún no se han creado artículos para la revista.</p>
              <button
                onClick={() => setShowForm(true)}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 border-2 border-red-600 transition-all duration-200 uppercase tracking-wide"
              >
                Crear Primer Artículo
              </button>
            </div>
          ) : (
            articulos.map((articulo) => (
              <article key={articulo.id} className="bg-white border-2 border-gray-300 shadow-lg hover:shadow-xl transition-shadow duration-300 p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                  <div className="flex-1 mb-4 lg:mb-0">
                    <div className="flex items-start space-x-4">
                      {/* Categoría Badge */}
                      <span
                        className="text-xs font-bold px-3 py-1 border-2 text-white flex-shrink-0"
                        style={{ backgroundColor: 'rgb(122, 134, 208)', borderColor: 'rgb(122, 134, 208)' }}
                      >
                        {articulo.seccion === 'portafolios' && '📚 Portafolios'}
                        {articulo.seccion === 'experiencias' && '🎓 Experiencias'}
                        {articulo.seccion === 'reflexiones' && '💭 Reflexiones'}
                        {articulo.seccion === 'creditos' && '🙏 Créditos'}
                      </span>

                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-black mb-2 font-serif line-clamp-2">
                          {articulo.titulo}
                        </h3>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            {articulo.autor}
                          </span>
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(articulo.fecha).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                          {articulo.permiso_padre && (
                            <span className="flex items-center text-red-600 font-bold">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                              </svg>
                              Requiere permiso
                            </span>
                          )}
                        </div>
                        <p className="text-gray-700 mt-2 line-clamp-2 leading-relaxed">
                          {articulo.contenido.substring(0, 200)}...
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Multimedia Preview */}
                  {articulo.multimedia && articulo.multimedia.length > 0 && (
                    <div className="flex-shrink-0 mb-4 lg:mb-0 lg:ml-6">
                      <div className="flex space-x-2">
                        {articulo.multimedia.slice(0, 3).map((media, index) => (
                          <div key={index} className="w-16 h-16 bg-gray-200 border-2 border-gray-300 overflow-hidden relative">
                            {media.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                              <Image
                                src={media}
                                alt={`Media ${index + 1}`}
                                fill
                                sizes="64px"
                                className="object-cover"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-300">
                                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                        ))}
                        {articulo.multimedia && articulo.multimedia.length > 3 && (
                          <div className="w-16 h-16 bg-gray-200 border-2 border-gray-300 flex items-center justify-center">
                            <span className="text-xs font-bold text-gray-600">
                              +{articulo.multimedia.length - 3}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-3 lg:ml-6">
                    <button
                      onClick={() => handleEdit(articulo)}
                      className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 border-2 border-gray-600 transition-all duration-200 flex items-center space-x-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Editar</span>
                    </button>
                    <button
                      onClick={() => handleDelete(articulo.id)}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 border-2 border-red-600 transition-all duration-200 flex items-center space-x-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
