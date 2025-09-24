import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    let body
    try {
      body = await request.json()
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      return NextResponse.json({
        error: 'INVALID_JSON',
        message: 'Formato de datos inválido'
      }, { status: 400 })
    }

    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({
        error: 'MISSING_CREDENTIALS',
        message: 'Correo electrónico y contraseña son requeridos'
      }, { status: 400 })
    }

    // Verificar si el usuario existe (email case-insensitive)
    const { data: user, error } = await supabaseAdmin
      .from('usuarios')
      .select('*')
      .eq('email', email.toLowerCase())
      .single()

    if (error || !user) {
      return NextResponse.json({
        error: 'EMAIL_NOT_FOUND',
        message: 'El correo electrónico no está registrado'
      }, { status: 401 })
    }

    // Verificar la contraseña
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json({
        error: 'INVALID_PASSWORD',
        message: 'La contraseña es incorrecta'
      }, { status: 401 })
    }

    // Si todo está bien, devolver éxito
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    console.error('Verification error:', error)
    return NextResponse.json({
      error: 'INTERNAL_ERROR',
      message: 'Error interno del servidor'
    }, { status: 500 })
  }
}