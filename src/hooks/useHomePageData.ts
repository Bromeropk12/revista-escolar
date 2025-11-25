import { useState, useMemo } from 'react'
import { useArticles, useArticlesStats } from '@/hooks/useArticles'
import { Articulo } from '@/types/articulos'

export interface HomePageData {
  // Estados de UI
  selectedSeccion: string
  currentPage: number
  isMenuOpen: boolean

  // Datos de artículos
  articulos: Articulo[]
  totalCount: number
  totalPages: number

  // Estadísticas
  stats: {
    total?: number
    authors?: number
    months?: number
  } | undefined

  // Estados de carga y error
  loading: boolean
  error: Error | null

  // Datos memoizados
  secciones: Array<{ value: string; label: string }>
  statsData: Array<{ icon: string; number: number | string; label: string }>
  galleryData: Array<{
    src: string
    title: string
    description: string
    icon: string
  }>
  sectionFilters: Array<{
    value: string
    label: string
    icon: string
    description: string
    gradient: string
    bgColor: string
  }>

  // Handlers
  setSelectedSeccion: (seccion: string) => void
  setCurrentPage: (page: number) => void
  toggleMenu: () => void
}

const PAGE_SIZE = 12

/**
 * Hook personalizado que maneja toda la lógica de datos y estado de la página principal
 * Centraliza la lógica común entre versiones desktop y móvil
 */
export function useHomePageData(): HomePageData {
  // Estados locales
  const [selectedSeccion, setSelectedSeccion] = useState('todas')
  const [currentPage, setCurrentPage] = useState(1)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  // Queries de React Query
  const { data, isLoading: loading, error } = useArticles(selectedSeccion, currentPage, PAGE_SIZE)
  const { data: stats } = useArticlesStats()

  // Extraer datos de la respuesta paginada
  const articulos = data?.articles || []
  const totalCount = data?.totalCount || 0
  const totalPages = data?.totalPages || 1

  // Handlers
  const toggleMenu = () => setIsMenuOpen(prev => !prev)

  // Datos memoizados para evitar recálculos
  const secciones = useMemo(() => [
    { value: 'todas', label: 'Todas las Secciones' },
    { value: 'portafolios', label: 'Portafolios Académicos' },
    { value: 'experiencias', label: 'Experiencias Pedagógicas' },
    { value: 'reflexiones', label: 'Reflexiones Críticas' },
    { value: 'creditos', label: 'Créditos y Reconocimientos' }
  ], [])

  const statsData = useMemo(() => [
    { icon: '📚', number: stats?.total || totalCount, label: 'Artículos' },
    { icon: '👥', number: stats?.authors || new Set(articulos.map((a: Articulo) => a.autor)).size, label: 'Autores' },
    { icon: '📅', number: stats?.months || new Set(articulos.map((a: Articulo) => new Date(a.fecha).getMonth())).size, label: 'Meses' },
    { icon: '⭐', number: '4.9', label: 'Calificación' }
  ], [stats, articulos, totalCount])

  const galleryData = useMemo(() => [
    {
      src: '/hero/hero1.jpg',
      title: 'Instalaciones Modernas',
      description: 'Espacios diseñados para fomentar la innovación y el pensamiento crítico',
      icon: '🏢'
    },
    {
      src: '/hero/hero2.jpg',
      title: 'Aprendizaje Activo',
      description: 'Estudiantes comprometidos en experiencias pedagógicas transformadoras',
      icon: '📚'
    },
    {
      src: '/hero/hero3.jpg',
      title: 'Creatividad en Acción',
      description: 'Eventos culturales que celebran el talento artístico de nuestra comunidad',
      icon: '🎭'
    }
  ], [])

  const sectionFilters = useMemo(() => [
    {
      value: 'todas',
      label: 'Todas las Secciones',
      icon: '📚',
      description: 'Acceso completo al contenido académico',
      gradient: 'from-slate-600 to-slate-800',
      bgColor: 'bg-gradient-to-br from-slate-50 to-gray-50'
    },
    {
      value: 'portafolios',
      label: 'Portafolios Académicos',
      icon: '🎯',
      description: 'Trabajos y proyectos estudiantiles destacados',
      gradient: 'from-blue-600 to-blue-800',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100'
    },
    {
      value: 'experiencias',
      label: 'Experiencias Pedagógicas',
      icon: '🔬',
      description: 'Metodologías y prácticas educativas innovadoras',
      gradient: 'from-green-600 to-green-800',
      bgColor: 'bg-gradient-to-br from-green-50 to-green-100'
    },
    {
      value: 'reflexiones',
      label: 'Reflexiones Críticas',
      icon: '💡',
      description: 'Análisis y pensamiento crítico sobre educación',
      gradient: 'from-amber-600 to-orange-800',
      bgColor: 'bg-gradient-to-br from-amber-50 to-orange-100'
    },
    {
      value: 'creditos',
      label: 'Créditos y Reconocimientos',
      icon: '🏅',
      description: 'Agradecimientos y reconocimientos institucionales',
      gradient: 'from-purple-600 to-purple-800',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100'
    }
  ], [])

  return {
    // Estados
    selectedSeccion,
    currentPage,
    isMenuOpen,

    // Datos
    articulos,
    totalCount,
    totalPages,
    stats,

    // Estados de carga
    loading,
    error,

    // Datos memoizados
    secciones,
    statsData,
    galleryData,
    sectionFilters,

    // Handlers
    setSelectedSeccion,
    setCurrentPage,
    toggleMenu
  }
}