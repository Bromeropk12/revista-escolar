import { NextRequest, NextResponse } from 'next/server'
import { resetWhatsAppSession } from '@/lib/whatsapp'

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Solicitud para cambiar cuenta de WhatsApp recibida')

    const result = await resetWhatsAppSession()

    if (result.success) {
      return NextResponse.json({
        message: 'Nueva cuenta de WhatsApp creada exitosamente. Escanea el nuevo código QR.',
        status: 'success'
      })
    } else {
      return NextResponse.json({
        error: 'Error cambiando cuenta de WhatsApp',
        details: result.error
      }, { status: 500 })
    }

  } catch (error) {
    console.error('❌ Error cambiando cuenta de WhatsApp:', error)
    return NextResponse.json({
      error: 'Error al cambiar cuenta de WhatsApp',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
}