import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const { data, error } = await supabase
          .from('usuarios')
          .select('*')
          .eq('email', credentials.email)
          .single()

        if (error || !data) {
          return null
        }

        // Verificar la contraseña hasheada con bcrypt
        const isValidPassword = await bcrypt.compare(credentials.password, data.password)
        if (isValidPassword) {
          return {
            id: data.id,
            email: data.email,
            role: data.role
          }
        }

        return null
      }
    })
  ],
  pages: {
    signIn: '/admin/login'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role
      }
      return session
    }
  }
})

export { handler as GET, handler as POST }