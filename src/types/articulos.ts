export interface Articulo {
  id?: string
  titulo: string
  autor: string
  fecha: string
  contenido: string
  multimedia: string[]
  seccion: 'portafolios' | 'experiencias' | 'reflexiones' | 'creditos'
  permiso_padre: boolean
  created_at?: string
  updated_at?: string
}

export type SeccionType = 'portafolios' | 'experiencias' | 'reflexiones' | 'creditos'