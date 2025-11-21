import { useQuery } from '@tanstack/react-query'
import { supabase, createSupabaseAdmin } from '@/lib/supabase'
import { Articulo } from '@/types/articulos'

// Hook para obtener todos los artículos con filtros y paginación
export function useArticles(seccion: string = 'todas', searchTerm: string = '', page: number = 1, pageSize: number = 10) {
  return useQuery({
    queryKey: ['articles', seccion, searchTerm, page, pageSize],
    queryFn: async (): Promise<{ articles: Articulo[], totalCount: number, totalPages: number, currentPage: number }> => {
      // Usar admin client en desarrollo para evitar problemas de RLS
      const client = process.env.NODE_ENV === 'development' ? createSupabaseAdmin() : supabase

      // Verificar que la tabla existe
      const { error: testError } = await client
        .from('articulos')
        .select('id')
        .limit(1)

      if (testError) {
        console.error('La tabla articulos no existe o hay un problema de conexión:', testError)
        throw new Error('Base de datos no configurada. Ejecuta el script database-setup-complete.sql en Supabase.')
      }

      // Primero obtener el conteo total para la paginación
      let countQuery = client
        .from('articulos')
        .select('*', { count: 'exact', head: true })
        .eq('permiso_padre', false)

      if (seccion !== 'todas') {
        countQuery = countQuery.eq('seccion', seccion)
      }

      const { count: totalCount, error: countError } = await countQuery

      if (countError) {
        console.error('Error counting articles:', countError, 'Query details:', { seccion, searchTerm })
        console.error('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
        throw new Error(`Error al contar los artículos: ${countError.message || 'Unknown error'}`)
      }

      // Calcular paginación
      const totalPages = Math.ceil((totalCount || 0) / pageSize)
      const from = (page - 1) * pageSize
      const to = from + pageSize - 1

      // Obtener artículos paginados
      let query = client
        .from('articulos')
        .select('*')
        .eq('permiso_padre', false)
        .order('fecha', { ascending: false })
        .range(from, to)

      if (seccion !== 'todas') {
        query = query.eq('seccion', seccion)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching articles:', error)
        throw new Error('Error al cargar los artículos')
      }

      // Filtrar por término de búsqueda si existe
      let filteredData = data || []
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase()
        filteredData = filteredData.filter(articulo =>
          articulo.titulo.toLowerCase().includes(term) ||
          articulo.contenido.toLowerCase().includes(term) ||
          articulo.autor.toLowerCase().includes(term)
        )
      }

      return {
        articles: filteredData,
        totalCount: totalCount || 0,
        totalPages: totalPages,
        currentPage: page
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
  })
}

// Hook para obtener un artículo específico
export function useArticle(id: string) {
  return useQuery({
    queryKey: ['article', id],
    queryFn: async (): Promise<Articulo | null> => {
      // Usar admin client en desarrollo para evitar problemas de RLS
      const client = process.env.NODE_ENV === 'development' ? createSupabaseAdmin() : supabase

      const { data, error } = await client
        .from('articulos')
        .select(`
          *,
          estudiantes:articulos_estudiantes(
            estudiante_id,
            estudiante:estudiantes(
              id,
              nombre,
              grado,
              curso,
              padre:padres(
                id,
                nombre,
                email
              )
            )
          )
        `)
        .eq('id', id)
        .eq('permiso_padre', false) // Solo artículos con permiso aprobado
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          // No encontrado
          return null
        }
        console.error('Error fetching article:', error)
        throw new Error('Error al cargar el artículo')
      }

      return data
    },
    enabled: !!id, // Solo ejecutar si hay ID
    staleTime: 10 * 60 * 1000, // 10 minutos para artículos individuales
    gcTime: 30 * 60 * 1000, // 30 minutos
  })
}

// Hook para obtener estadísticas de artículos
export function useArticlesStats() {
  return useQuery({
    queryKey: ['articles-stats'],
    queryFn: async () => {
      // Usar admin client en desarrollo para evitar problemas de RLS
      const client = process.env.NODE_ENV === 'development' ? createSupabaseAdmin() : supabase

      const { data, error } = await client
        .from('articulos')
        .select('autor, fecha, seccion')
        .eq('permiso_padre', false)

      if (error) {
        console.error('Error fetching articles stats:', error)
        throw new Error('Error al cargar estadísticas')
      }

      const articles = data || []
      return {
        total: articles.length,
        authors: new Set(articles.map(a => a.autor)).size,
        months: new Set(articles.map(a => new Date(a.fecha).getMonth())).size,
      }
    },
    staleTime: 15 * 60 * 1000, // 15 minutos
    gcTime: 60 * 60 * 1000, // 1 hora
  })
}