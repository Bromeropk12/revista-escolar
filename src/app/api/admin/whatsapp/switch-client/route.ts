import { NextRequest, NextResponse } from 'next/server'
import { switchToClient, getAvailableClients } from '@/lib/whatsapp'

export async function POST(request: NextRequest) {
  try {
    const { clientId } = await request.json()

    if (!clientId) {
      return NextResponse.json({
        error: 'ID del cliente requerido'
      }, { status: 400 })
    }

    console.log(`🔄 Solicitud para cambiar a cliente WhatsApp: ${clientId}`)

    await switchToClient(clientId)

    return NextResponse.json({
      message: `Cliente WhatsApp cambiado exitosamente a: ${clientId}`,
      status: 'success',
      clientId
    })

  } catch (error: any) {
    console.error('❌ Error cambiando cliente WhatsApp:', error)
    return NextResponse.json({
      error: 'Error al cambiar cliente WhatsApp',
      details: error.message
    }, { status: 500 })
  }
}

export async function GET() {
  try {
    const clients = getAvailableClients()

    return NextResponse.json({
      clients,
      currentClientId: clients.find(c => c.isActive)?.id || null
    })

  } catch (error: any) {
    console.error('Error obteniendo clientes:', error)
    return NextResponse.json({
      error: 'Error al obtener clientes',
      details: error.message
    }, { status: 500 })
  }
}