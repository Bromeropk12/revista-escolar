import { NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'
import { getWhatsAppStatus } from '@/lib/whatsapp'

export async function GET(request: NextRequest) {
  try {
    const status = getWhatsAppStatus()

    if (!status.qr) {
      return NextResponse.json({
        error: 'No hay código QR disponible. Intenta cambiar la cuenta de WhatsApp primero.'
      }, { status: 404 })
    }

    // Generar imagen QR como base64
    const qrImage = await QRCode.toDataURL(status.qr, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })

    return NextResponse.json({
      qr: status.qr,
      qrImage: qrImage,
      status: status
    })

  } catch (error) {
    console.error('Error generando QR:', error)
    return NextResponse.json({
      error: 'Error interno del servidor al generar QR',
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, { status: 500 })
  }
}