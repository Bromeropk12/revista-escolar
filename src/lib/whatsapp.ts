import { Client, LocalAuth } from 'whatsapp-web.js'

let client: Client | null = null
let isReady = false

export async function initializeWhatsApp() {
  if (typeof window !== 'undefined') return // No ejecutar en cliente

  client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--disable-gpu',
        '--single-process',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding'
      ]
    }
  })

  client.on('qr', async (qr) => {
    console.log('QR Code generado. Escanea con WhatsApp:')
    console.log(qr)

    // Intentar usar qrcode-terminal si está disponible
    try {
      const qrcode = (await import('qrcode-terminal')).default
      qrcode.generate(qr, { small: true })
    } catch (error) {
      console.log('qrcode-terminal no disponible, usa el código QR de arriba')
    }
  })

  client.on('ready', () => {
    console.log('WhatsApp client is ready!')
    isReady = true
  })

  client.on('auth_failure', (msg) => {
    console.error('Authentication failed:', msg)
    isReady = false
  })

  client.on('disconnected', (reason) => {
    console.log('WhatsApp disconnected:', reason)
    isReady = false
  })

  client.initialize().catch((error) => {
    console.error('Error initializing WhatsApp client:', error)
  })
}

export async function sendWhatsAppMessage(phone: string, message: string): Promise<boolean> {
  if (!client || !isReady) {
    console.error('WhatsApp client not ready')
    return false
  }

  try {
    // Limpiar el número de teléfono (remover espacios, guiones, etc.)
    const cleanPhone = phone.replace(/\D/g, '')

    // Asegurar que tenga el prefijo internacional
    const fullPhone = cleanPhone.startsWith('57') ? cleanPhone : `57${cleanPhone}`

    const chatId = fullPhone + '@c.us'

    // Verificar si el número es válido
    const isValid = await client.isRegisteredUser(chatId)
    if (!isValid) {
      console.error('Número de teléfono no registrado en WhatsApp:', fullPhone)
      return false
    }

    await client.sendMessage(chatId, message)
    console.log('Mensaje de WhatsApp enviado exitosamente a:', fullPhone)
    return true
  } catch (error) {
    console.error('Error enviando mensaje de WhatsApp:', error)
    return false
  }
}

export function getWhatsAppStatus() {
  return {
    initialized: client !== null,
    ready: isReady
  }
}