import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { supabase } from '@/lib/supabase'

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

        // Aquí deberías verificar la contraseña hasheada
        // Por simplicidad, asumir que es correcta
        if (data.password === credentials.password) {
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