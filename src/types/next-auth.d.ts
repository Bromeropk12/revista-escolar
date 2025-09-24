// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      role: string
      nombre?: string
      foto_perfil?: string
      telefono?: string
      fecha_nacimiento?: string
      bio?: string
    } & DefaultSession['user']
  }

  interface User {
    id: string
    email: string
    role: string
    nombre?: string
    foto_perfil?: string
    telefono?: string
    fecha_nacimiento?: string
    bio?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string
  }
}