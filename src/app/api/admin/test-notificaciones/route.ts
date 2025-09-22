import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, mensaje } = body

    const resultados = {
      email: { enviado: false, error: null as string | null }
    }

    // Probar email
    if (email) {
      try {
        const emailEnviado = await sendEmail(
          email,
          'Prueba de Notificaciones - Colegio San Francisco',
          mensaje || 'Esta es una prueba del sistema de notificaciones por email.'
        )
        resultados.email = {
          enviado: emailEnviado,
          error: emailEnviado ? null : 'Error enviando email'
        }
      } catch (error) {
        resultados.email = {
          enviado: false,
          error: error instanceof Error ? error.message : 'Error desconocido'
        }
      }
    }

    return NextResponse.json({
      message: 'Prueba de email completada',
      resultados
    })

  } catch (error) {
    console.error('Error en API test-notificaciones:', error)
    return NextResponse.json({
      error: 'Error interno del servidor',
      detalles: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      configuracion: {
        email: {
          smtp_host: process.env.SMTP_HOST ? 'Configurado' : 'No configurado',
          smtp_user: process.env.SMTP_USER ? 'Configurado' : 'No configurado',
          smtp_pass: process.env.SMTP_PASS ? 'Configurado' : 'No configurado'
        }
      }
    })
  } catch (error) {
    console.error('Error obteniendo estado:', error)
    return NextResponse.json({
      error: 'Error interno del servidor',
      detalles: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
}