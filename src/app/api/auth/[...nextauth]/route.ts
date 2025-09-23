import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const handler = NextAuth({
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60, // 1 hour
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60, // 24 hours
      },
    },
    callbackUrl: {
      name: `next-auth.callback-url`,
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    csrfToken: {
      name: `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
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

        const { data, error } = await supabaseAdmin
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
    signIn: '/admin/login',
    error: '/admin/login'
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
    async jwt({ token, user, trigger, session }) {
      // Persist the role in the JWT token
      if (user) {
        token.role = user.role
      }
      // Handle session updates
      if (trigger === 'update' && session) {
        token.role = session.user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role
        session.user.id = token.sub
      }
      return session
    }
  }
})

export { handler as GET, handler as POST }