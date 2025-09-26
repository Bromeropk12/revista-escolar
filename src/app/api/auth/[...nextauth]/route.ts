import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import { loginRateLimit, checkRateLimit, getClientIP } from '@/lib/rate-limit'
import { securityLogger } from '@/lib/security-logger'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const authOptions = {
  session: {
    strategy: 'jwt' as const,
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
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          // Log failed login attempt - missing credentials
          await securityLogger.logLoginFailed(
            credentials?.email || 'unknown',
            'missing_credentials',
            req?.headers?.['x-forwarded-for'] as string,
            req?.headers?.['user-agent'] as string
          )
          throw new Error('MISSING_CREDENTIALS')
        }

        const email = credentials.email.toLowerCase()
        const clientIP = req?.headers?.['x-forwarded-for'] as string ||
                        req?.headers?.['x-real-ip'] as string ||
                        req?.headers?.['x-client-ip'] as string ||
                        'unknown'
        const userAgent = req?.headers?.['user-agent'] as string || 'unknown'

        // Check rate limiting
        const rateLimitResult = await checkRateLimit(loginRateLimit, clientIP, req as any)
        if (!rateLimitResult.success) {
          await securityLogger.logRateLimitExceeded(clientIP, clientIP, userAgent)
          throw new Error('RATE_LIMIT_EXCEEDED')
        }

        const { data, error } = await supabaseAdmin
          .from('usuarios')
          .select('*')
          .eq('email', email)
          .single()

        if (error || !data) {
          // Log failed login attempt - email not found
          await securityLogger.logLoginFailed(email, 'email_not_found', clientIP, userAgent)
          throw new Error('EMAIL_NOT_FOUND')
        }

        // Verificar la contraseña hasheada con bcrypt
        const isValidPassword = await bcrypt.compare(credentials.password, data.password)
        if (!isValidPassword) {
          // Log failed login attempt - invalid password
          await securityLogger.logLoginFailed(email, 'invalid_password', clientIP, userAgent)
          throw new Error('INVALID_PASSWORD')
        }

        // Log successful login
        await securityLogger.logLoginSuccess(data.id, email, clientIP, userAgent)

        // Actualizar último acceso
        await supabaseAdmin
          .from('usuarios')
          .update({ ultimo_acceso: new Date().toISOString() })
          .eq('id', data.id)

        return {
          id: data.id,
          email: data.email,
          role: data.role,
          nombre: data.nombre,
          foto_perfil: data.foto_perfil,
          telefono: data.telefono,
          fecha_nacimiento: data.fecha_nacimiento,
          bio: data.bio
        }
      }
    })
  ],
  pages: {
    signIn: '/admin/login',
    error: '/admin/login'
  },
  callbacks: {
    async jwt({ token, user, trigger, session }: any) {
      // Persist the role and profile data in the JWT token
      if (user) {
        token.role = user.role
        token.nombre = user.nombre
        token.foto_perfil = user.foto_perfil
        token.telefono = user.telefono
        token.fecha_nacimiento = user.fecha_nacimiento
        token.bio = user.bio
      }
      // Handle session updates
      if (trigger === 'update' && session) {
        token.role = session.user.role
        token.nombre = session.user.nombre
        token.foto_perfil = session.user.foto_perfil
        token.telefono = session.user.telefono
        token.fecha_nacimiento = session.user.fecha_nacimiento
        token.bio = session.user.bio
      }
      return token
    },
    async session({ session, token }: any) {
      if (token && session.user) {
        session.user.role = token.role
        session.user.id = token.sub
        session.user.nombre = token.nombre
        session.user.foto_perfil = token.foto_perfil
        session.user.telefono = token.telefono
        session.user.fecha_nacimiento = token.fecha_nacimiento
        session.user.bio = token.bio
      }
      return session
    }
  }
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }