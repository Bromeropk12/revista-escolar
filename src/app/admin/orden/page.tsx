'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { NotificationSystem, useNotifications } from '@/components/NotificationSystem'

interface Articulo {
  id: string
  titulo: string
  autor: string
  orden?: number
  seccion: string
  fecha: string
}

export default function OrdenArticulosPage() {
   const { data: session, status } = useSession()
   const router = useRouter()
   const { notifications, addNotification, removeNotification } = useNotifications()
   const [articulos, setArticulos] = useState<Articulo[]>([])
   const [loading, setLoading] = useState(true)
   const [saving, setSaving] = useState(false)
   const [draggedItem, setDraggedItem] = useState<Articulo | null>(null)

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
      const response = await fetch('/api/admin/articulos/orden')
      if (response.ok) {
        const data = await response.json()
        setArticulos(data.articulos || [])
      } else {
        addNotification('error', 'Error al Cargar Artículos', 'No se pudieron cargar los artículos para ordenar')
      }
    } catch (error) {
      addNotification('error', 'Error de Conexión', 'No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const handleDragStart = (e: React.DragEvent, articulo: Articulo) => {
    setDraggedItem(articulo)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetArticulo: Articulo) => {
    e.preventDefault()

    if (!draggedItem || draggedItem.id === targetArticulo.id) return

    const draggedIndex = articulos.findIndex(a => a.id === draggedItem.id)
    const targetIndex = articulos.findIndex(a => a.id === targetArticulo.id)

    const newArticulos = [...articulos]
    newArticulos.splice(draggedIndex, 1)
    newArticulos.splice(targetIndex, 0, draggedItem)

    setArticulos(newArticulos)
    setDraggedItem(null)
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
  }

  const saveOrder = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/admin/articulos/orden', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          articulos: articulos.map((articulo, index) => ({
            id: articulo.id,
            orden: index + 1
          }))
        })
      })

      if (response.ok) {
        addNotification('success', 'Orden Guardado', 'El orden de artículos se ha guardado correctamente')
        fetchArticulos() // Recargar para obtener el orden actualizado
      } else {
        addNotification('error', 'Error al Guardar', 'No se pudo guardar el orden de artículos')
      }
    } catch (error) {
      addNotification('error', 'Error de Conexión', 'Error al guardar el orden de artículos')
    } finally {
      setSaving(false)
    }
  }

  const getSeccionLabel = (seccion: string) => {
    const labels = {
      portafolios: 'Portafolios Estudiantiles',
      experiencias: 'Experiencias Pedagógicas',
      reflexiones: 'Reflexiones Críticas',
      creditos: 'Créditos y Agradecimientos'
    }
    return labels[seccion as keyof typeof labels] || seccion
  }

  if (status === 'loading' || loading) {
    return <div className="flex justify-center items-center h-screen">Cargando...</div>
  }

  if (!session || session.user.role !== 'admin') {
    return null
  }

  return (
    <>
      <NotificationSystem notifications={notifications} onRemove={removeNotification} />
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
                  Ordenar Artículos del PDF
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
                onClick={saveOrder}
                disabled={saving}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 border-2 border-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Guardando...' : '💾 Guardar Orden'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="bg-white border-2 border-gray-300 shadow-lg p-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-black mb-2 font-serif">
              Organizar Artículos
            </h2>
            <div className="w-16 h-1 bg-red-600"></div>
            <p className="text-gray-600 mt-4">
              Arrastra y suelta los artículos para cambiar el orden en que aparecerán en el PDF de la revista.
              El orden se guardará automáticamente al hacer clic en &quot;Guardar Orden&quot;.
            </p>
          </div>

          {articulos.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600 text-lg">No hay artículos publicados para ordenar.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {articulos.map((articulo, index) => (
                <div
                  key={articulo.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, articulo)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, articulo)}
                  onDragEnd={handleDragEnd}
                  className={`bg-gray-50 border-2 border-gray-200 p-4 rounded-lg cursor-move hover:border-red-400 transition-all duration-200 ${
                    draggedItem?.id === articulo.id ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-black text-lg">{articulo.titulo}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span>Por: {articulo.autor}</span>
                        <span>•</span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                          {getSeccionLabel(articulo.seccion)}
                        </span>
                        <span>•</span>
                        <span>{new Date(articulo.fecha).toLocaleDateString('es-ES')}</span>
                      </div>
                    </div>
                    <div className="text-gray-400">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {articulos.length > 0 && (
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-bold text-blue-800 mb-2">💡 Consejos para ordenar:</h4>
              <ul className="text-blue-700 text-sm space-y-1">
                <li>• Los artículos aparecerán en el PDF en el orden que veas aquí</li>
                <li>• Arrastra un artículo hacia arriba o abajo para cambiar su posición</li>
                <li>• Recuerda guardar los cambios después de reordenar</li>
                <li>• El orden afecta cómo se presentarán los contenidos en la revista final</li>
              </ul>
            </div>
          )}
        </div>
      </main>
    </div>
    </>
  )
}