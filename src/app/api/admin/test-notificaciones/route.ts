import { NextRequest, NextResponse } from 'next/server'
import { sendWhatsAppMessage, getWhatsAppStatus, initializeWhatsApp } from '@/lib/whatsapp'
import { sendEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    // Si es una solicitud de inicialización de WhatsApp
    if (action === 'init_whatsapp') {
      console.log('🚀 Inicializando WhatsApp manualmente...')
      try {
        await initializeWhatsApp()
        return NextResponse.json({
          message: 'WhatsApp inicializado correctamente',
          success: true
        })
      } catch (error) {
        console.error('Error inicializando WhatsApp:', error)
        return NextResponse.json({
          error: 'Error inicializando WhatsApp',
          details: error instanceof Error ? error.message : 'Error desconocido'
        }, { status: 500 })
      }
    }

    // Si es una solicitud de QR
    if (action === 'get_qr') {
      const status = await getWhatsAppStatus()

      if (!status.qr) {
        return NextResponse.json({
          error: 'No hay código QR disponible. Intenta cambiar la cuenta de WhatsApp primero.'
        }, { status: 404 })
      }

      return NextResponse.json({
        qr: status.qr,
        status: status
      })
    }

    // Si es una prueba de notificaciones
    const { email, whatsapp, mensaje } = body

    const whatsappStatusForTest = await getWhatsAppStatus()
    const resultados = {
      email: { enviado: false, error: null as string | null },
      whatsapp: { enviado: false, error: null as string | null, status: whatsappStatusForTest }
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

    // Probar WhatsApp
    if (whatsapp) {
      try {
        const whatsappEnviado = await sendWhatsAppMessage(
          whatsapp,
          mensaje || 'Esta es una prueba del sistema de notificaciones por WhatsApp.'
        )
        resultados.whatsapp.enviado = whatsappEnviado
        resultados.whatsapp.error = null
      } catch (error) {
        resultados.whatsapp.enviado = false
        resultados.whatsapp.error = error instanceof Error ? error.message : 'Error desconocido'
      }
    }

    return NextResponse.json({
      message: 'Prueba de notificaciones completada',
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
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  try {
    // Obtener estado general de WhatsApp (sin inicializar automáticamente)
    const whatsappStatus = await getWhatsAppStatus()

    if (!whatsappStatus) {
      throw new Error('No se pudo obtener el estado de WhatsApp')
    }

    return NextResponse.json({
      whatsapp: whatsappStatus,
      configuracion: {
        email: {
          smtp_host: process.env.SMTP_HOST ? 'Configurado' : 'No configurado',
          smtp_user: process.env.SMTP_USER ? 'Configurado' : 'No configurado',
          smtp_pass: process.env.SMTP_PASS ? 'Configurado' : 'No configurado'
        },
        whatsapp: {
          disponible: whatsappStatus.initialized ? 'Disponible' : 'No disponible'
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