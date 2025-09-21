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
  estudiantes?: ArticuloEstudiante[]
}

export interface ArticuloEstudiante {
  id?: string
  articulo_id: string
  estudiante_id: string
  estudiante?: Estudiante
  created_at?: string
}

export interface Estudiante {
  id: string
  nombre: string
  grado: number
  curso: number
  padre_id: string
  padre?: Padre
  created_at?: string
  updated_at?: string
}

export interface Padre {
  id: string
  nombre: string
  email: string
  whatsapp: string
  created_at?: string
  updated_at?: string
}

export interface PermisoPadre {
  id?: string
  articulo_id: string
  estudiante_id: string
  padre_id: string
  estado: 'pendiente' | 'aprobado' | 'rechazado'
  fecha_solicitud: string
  fecha_respuesta?: string
  comentarios?: string
  articulo?: Articulo
  estudiante?: Estudiante
  padre?: Padre
  created_at?: string
  updated_at?: string
}

export type SeccionType = 'portafolios' | 'experiencias' | 'reflexiones' | 'creditos'
export type EstadoPermiso = 'pendiente' | 'aprobado' | 'rechazado'