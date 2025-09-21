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
          throw new Error('MISSING_CREDENTIALS')
        }

        const { data, error } = await supabase
          .from('usuarios')
          .select('*')
          .eq('email', credentials.email.toLowerCase())
          .single()

        if (error || !data) {
          throw new Error('EMAIL_NOT_FOUND')
        }

        // Verificar la contraseña hasheada con bcrypt
        const isValidPassword = await bcrypt.compare(credentials.password, data.password)
        if (!isValidPassword) {
          throw new Error('INVALID_PASSWORD')
        }

        return {
          id: data.id,
          email: data.email,
          role: data.role
        }
      }
    })
  ],
  pages: {
    signIn: '/admin/login'
  },
  callbacks: {
    async signIn({ credentials, user, account, profile, email, credentials: creds }) {
      // This callback is called before authorize, but we can use it to handle errors
      // The errors from authorize will be caught here if we throw them
      try {
        // The authorize function will throw errors, we can catch them here
        return true
      } catch (error) {
        return false
      }
    },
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