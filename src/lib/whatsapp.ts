// Nota: whatsapp-web.js requiere configuración del servidor
// Esta es una implementación básica que necesitará ajustes

import { Client } from 'whatsapp-web.js'

let client: Client | null = null

export function initializeWhatsApp() {
  if (typeof window === 'undefined') {
    // Solo en servidor
    client = new Client({})
    client.initialize()
  }
}

export async function sendWhatsAppMessage(phone: string, message: string) {
  if (!client) {
    console.error('WhatsApp client not initialized')
    return false
  }

  try {
    const chatId = phone + '@c.us'
    await client.sendMessage(chatId, message)
    console.log('WhatsApp message sent successfully')
    return true
  } catch (error) {
    console.error('Error sending WhatsApp message:', error)
    return false
  }
}