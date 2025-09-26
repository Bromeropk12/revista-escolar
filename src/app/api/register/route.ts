import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import { registerRateLimit, checkRateLimit } from '@/lib/rate-limit'
import { validatePassword } from '@/lib/password-policy'
import { securityLogger } from '@/lib/security-logger'

// Usar service role key para bypass RLS
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, adminSecret } = await request.json()

    // Extraer información del cliente para logging
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                     request.headers.get('x-real-ip') ||
                     request.headers.get('x-client-ip') ||
                     'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    // Rate limiting
    const rateLimitResult = await checkRateLimit(registerRateLimit, clientIP, request)
    if (!rateLimitResult.success) {
      await securityLogger.logRateLimitExceeded(clientIP, clientIP, userAgent)
      return NextResponse.json(
        { error: 'Demasiados intentos de registro. Inténtalo más tarde.' },
        { status: 429 }
      )
    }

    // Validaciones básicas
    if (!name || !email || !password) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        email: email || 'unknown',
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'missing_required_fields', fields: { name: !!name, email: !!email, password: !!password } },
        severity: 'medium'
      })
      return NextResponse.json(
        { error: 'Nombre, email y contraseña son obligatorios' },
        { status: 400 }
      )
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'invalid_email_format' },
        severity: 'low'
      })
      return NextResponse.json(
        { error: 'Formato de email inválido' },
        { status: 400 }
      )
    }

    // Validar contraseña con políticas robustas
    const passwordValidation = validatePassword(password)
    if (!passwordValidation.isValid) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'weak_password', errors: passwordValidation.errors },
        severity: 'medium'
      })
      return NextResponse.json(
        {
          error: 'Contraseña no cumple con los requisitos de seguridad',
          requirements: passwordValidation.errors
        },
        { status: 400 }
      )
    }

    // Validar secret de administrador (temporal - debería ser más seguro en producción)
    if (!adminSecret || adminSecret !== process.env.ADMIN_REGISTRATION_SECRET) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'invalid_admin_secret' },
        severity: 'high'
      })
      return NextResponse.json(
        { error: 'Credenciales de administrador inválidas' },
        { status: 403 }
      )
    }

    // Verificar si el email ya existe
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from('usuarios')
      .select('email')
      .eq('email', email.toLowerCase())
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking existing user:', checkError)
      await securityLogger.log({
        eventType: 'suspicious_activity',
        email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'database_error_checking_user', error: checkError.message },
        severity: 'high'
      })
      return NextResponse.json(
        { error: 'Error interno del servidor' },
        { status: 500 }
      )
    }

    if (existingUser) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'duplicate_email_attempt' },
        severity: 'medium'
      })
      return NextResponse.json(
        { error: 'Ya existe un usuario con este email' },
        { status: 409 }
      )
    }

    // Hashear contraseña con salt alto
    const hashedPassword = await bcrypt.hash(password, 12)

    // Crear usuario
    const { data, error: insertError } = await supabaseAdmin
      .from('usuarios')
      .insert([{
        nombre: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role: 'admin'
      }])
      .select()

    if (insertError) {
      console.error('Error creating user:', insertError)
      await securityLogger.log({
        eventType: 'suspicious_activity',
        email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'database_error_creating_user', error: insertError.message },
        severity: 'high'
      })
      return NextResponse.json(
        { error: 'Error al crear la cuenta' },
        { status: 500 }
      )
    }

    // Log registro exitoso
    await securityLogger.log({
      eventType: 'admin_action',
      userId: data[0].id,
      email,
      ipAddress: clientIP,
      userAgent,
      metadata: { action: 'user_registration', password_strength: passwordValidation.strength },
      severity: 'low'
    })

    return NextResponse.json({
      message: 'Cuenta creada exitosamente',
      user: { id: data[0].id, email: data[0].email, nombre: data[0].nombre }
    })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}