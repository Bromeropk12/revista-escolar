import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import { passwordChangeRateLimit, checkRateLimit } from '@/lib/rate-limit'
import { validatePassword } from '@/lib/password-policy'
import { securityLogger } from '@/lib/security-logger'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Extraer información del cliente para logging
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                     request.headers.get('x-real-ip') ||
                     request.headers.get('x-client-ip') ||
                     'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    // Rate limiting para cambio de contraseña
    const rateLimitResult = await checkRateLimit(passwordChangeRateLimit, session.user.id, request)
    if (!rateLimitResult.success) {
      await securityLogger.logRateLimitExceeded(session.user.id, clientIP, userAgent)
      return NextResponse.json(
        { error: 'Demasiados intentos de cambio de contraseña. Inténtalo más tarde.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { currentPassword, newPassword } = body

    // Validaciones básicas
    if (!currentPassword || !newPassword) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        userId: session.user.id,
        email: session.user.email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'missing_password_fields' },
        severity: 'low'
      })
      return NextResponse.json(
        { error: 'Contraseña actual y nueva son requeridas' },
        { status: 400 }
      )
    }

    // Validar nueva contraseña con políticas robustas
    const passwordValidation = validatePassword(newPassword)
    if (!passwordValidation.isValid) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        userId: session.user.id,
        email: session.user.email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'weak_password_change', errors: passwordValidation.errors },
        severity: 'medium'
      })
      return NextResponse.json(
        {
          error: 'La nueva contraseña no cumple con los requisitos de seguridad',
          requirements: passwordValidation.errors
        },
        { status: 400 }
      )
    }

    // Obtener usuario actual
    const { data: user, error: fetchError } = await supabaseAdmin
      .from('usuarios')
      .select('password')
      .eq('id', session.user.id)
      .single()

    if (fetchError || !user) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      )
    }

    // Verificar contraseña actual
    const isValidCurrentPassword = await bcrypt.compare(currentPassword, user.password)
    if (!isValidCurrentPassword) {
      await securityLogger.log({
        eventType: 'suspicious_activity',
        userId: session.user.id,
        email: session.user.email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'incorrect_current_password' },
        severity: 'medium'
      })
      return NextResponse.json(
        { error: 'La contraseña actual es incorrecta' },
        { status: 400 }
      )
    }

    // Hashear nueva contraseña con salt alto
    const hashedNewPassword = await bcrypt.hash(newPassword, 12)

    // Actualizar contraseña
    const { error: updateError } = await supabaseAdmin
      .from('usuarios')
      .update({
        password: hashedNewPassword,
        updated_at: new Date().toISOString()
      })
      .eq('id', session.user.id)

    if (updateError) {
      console.error('Error updating password:', updateError)
      await securityLogger.log({
        eventType: 'suspicious_activity',
        userId: session.user.id,
        email: session.user.email,
        ipAddress: clientIP,
        userAgent,
        metadata: { reason: 'database_error_password_update', error: updateError.message },
        severity: 'high'
      })
      return NextResponse.json(
        { error: 'Error al actualizar contraseña' },
        { status: 500 }
      )
    }

    // Log cambio de contraseña exitoso
    await securityLogger.logPasswordChange(
      session.user.id,
      session.user.email,
      clientIP,
      userAgent
    )

    return NextResponse.json({
      success: true,
      message: 'Contraseña actualizada correctamente',
      strength: passwordValidation.strength
    })

  } catch (error) {
    console.error('Password change error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}