export interface Articulo {
  id?: string
  titulo: string
  autor: string
  fecha: string
  contenido: string
  multimedia: string[]
  seccion: 'portafolios' | 'experiencias' | 'reflexiones' | 'creditos'
  permiso_padre: boolean
  orden?: number
  created_at?: string
  updated_at?: string
}

export type SeccionType = 'portafolios' | 'experiencias' | 'reflexiones' | 'creditos'