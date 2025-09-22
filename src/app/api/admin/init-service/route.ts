import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    console.log('🚀 Inicializando servicio de notificaciones para admin...')

    // Aquí puedes agregar cualquier inicialización necesaria
    // Por ejemplo: verificar conexión con servicios de email, WhatsApp, etc.

    // Simular inicialización del servicio
    const serviceStatus = {
      emailService: 'ready',
      whatsappService: 'ready',
      notificationService: 'active',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    }

    console.log('✅ Servicio de notificaciones inicializado correctamente:', serviceStatus)

    return NextResponse.json({
      success: true,
      message: 'Servicio de notificaciones inicializado correctamente',
      status: serviceStatus
    })

  } catch (error) {
    console.error('❌ Error inicializando servicio de notificaciones:', error)

    return NextResponse.json({
      success: false,
      message: 'Error inicializando servicio de notificaciones',
      error: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
}