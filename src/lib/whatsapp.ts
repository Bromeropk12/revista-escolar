/* eslint-disable @typescript-eslint/no-explicit-any */
let Client: any = null
let LocalAuth: any = null
let client: any = null
let isReady = false
let isInitialized = false
let currentQR: string = ''
let qrCountdown: number = 0
let qrInterval: NodeJS.Timeout | null = null
let lastActivity = Date.now()

// Estados para la interfaz
export interface WhatsAppState {
  status: 'disconnected' | 'connecting' | 'waiting_qr' | 'ready' | 'error'
  qr: string
  countdown: number
  message: string
  initialized?: boolean
  ready?: boolean
}

// Importar dinámicamente solo en servidor
if (typeof window === 'undefined') {
  try {
    const whatsapp = require('whatsapp-web.js') // eslint-disable-line @typescript-eslint/no-require-imports
    Client = whatsapp.Client
    LocalAuth = whatsapp.LocalAuth
    console.log('📱 WhatsApp Web.js loaded')
  } catch (error: any) {
    console.warn('whatsapp-web.js not available:', error?.message)
  }
}

// Función simplificada para verificar archivos de sesión
function hasSessionFiles(): boolean {
  try {
    const fs = require('fs')
    const path = require('path')
    const sessionPath = path.join(process.cwd(), '.wwebjs_auth', 'session-revista-escolar')
    return fs.existsSync(sessionPath)
  } catch (error) {
    return false
  }
}

// Función para iniciar cuenta regresiva del QR
function startQRCountdown() {
  if (qrInterval) {
    clearInterval(qrInterval)
  }

  qrCountdown = 30 // 30 segundos

  qrInterval = setInterval(() => {
    qrCountdown--

    if (qrCountdown <= 0) {
      console.log('⏰ QR expirado, generando nuevo...')
      clearInterval(qrInterval!)
      qrInterval = null
      // Generar nuevo QR automáticamente
      generateNewQR()
    }
  }, 1000)
}

// Función para generar nuevo QR
async function generateNewQR() {
  if (!client || !isInitialized) return

  try {
    console.log('🔄 Generando nuevo código QR...')
    // Forzar regeneración del QR
    await client.resetAuth()
    // El evento 'qr' se disparará automáticamente
  } catch (error) {
    console.error('Error generando nuevo QR:', error)
  }
}

export async function initializeWhatsApp() {
  if (typeof window !== 'undefined' || isInitialized) return

  try {
    console.log('🚀 Inicializando WhatsApp...')

    // Resetear estado anterior
    if (client) {
      try {
        await client.destroy()
      } catch (error) {
        console.error('Error destruyendo cliente anterior:', (error as Error).message)
      }
      client = null
    }

    isInitialized = true
    isReady = false
    currentQR = ''
    qrCountdown = 0

    client = new Client({
      authStrategy: new LocalAuth({
        clientId: 'revista-escolar',
        dataPath: './.wwebjs_auth'
      }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--disable-software-rasterizer',
          '--disable-features=IsolateOrigins,site-per-process',
          '--disable-web-security'
        ],
        executablePath: process.env.CHROME_PATH || undefined
      },
      webVersionCache: {
        type: 'local',
        path: './.wwebjs_cache'
      }
    })

    // Eventos básicos
    client.on('qr', (qr: string) => {
      currentQR = qr
      console.log('📱 QR generado - Escanea ahora!')
      startQRCountdown()
    })

    client.on('ready', () => {
      console.log('✅ WhatsApp conectado!')
      isReady = true
      currentQR = ''
      qrCountdown = 0
      if (qrInterval) {
        clearInterval(qrInterval)
        qrInterval = null
      }
    })

    client.on('auth_failure', (msg: string) => {
      console.error('❌ Error de autenticación:', msg)
      isReady = false
      currentQR = ''
      qrCountdown = 0
      if (qrInterval) {
        clearInterval(qrInterval)
        qrInterval = null
      }
    })

    client.on('disconnected', (reason: string) => {
      console.log('📱 Desconectado:', reason)
      isReady = false
      currentQR = ''
      qrCountdown = 0
      if (qrInterval) {
        clearInterval(qrInterval)
        qrInterval = null
      }
    })

    await client.initialize()
    console.log('✅ WhatsApp inicializado')

  } catch (error: any) {
    console.error('❌ Error inicializando WhatsApp:', error.message)
    isInitialized = false
    isReady = false
    currentQR = ''
    qrCountdown = 0
  }
}

export async function resetWhatsAppSession() {
  console.log('🔄 Reseteando sesión de WhatsApp...')

  // Limpiar intervalos
  if (qrInterval) {
    clearInterval(qrInterval)
    qrInterval = null
  }

  // Destruir cliente actual con más paciencia
  if (client) {
    try {
      console.log('⏳ Esperando a que el cliente se cierre...')
      await Promise.race([
        client.destroy(),
        new Promise(resolve => setTimeout(resolve, 10000)) // Timeout de 10 segundos
      ])
      console.log('📱 Cliente destruido')
    } catch (error: any) {
      console.error('Error destruyendo cliente:', error.message)
      // Forzar limpieza incluso si destroy falla
      client = null
    }
  }

  // Esperar un poco más antes de intentar limpiar archivos
  await new Promise(resolve => setTimeout(resolve, 2000))

  // Limpiar archivos con manejo ultra-robusto para Windows
  try {
    const fs = require('fs')
    const path = require('path')
    const authPath = path.join(process.cwd(), '.wwebjs_auth')
    const cachePath = path.join(process.cwd(), '.wwebjs_cache')

    const cleanupPaths = [authPath, cachePath]

    for (const cleanupPath of cleanupPaths) {
      try {
        if (fs.existsSync(cleanupPath)) {
          console.log(`🧹 Intentando limpiar ${cleanupPath.split('\\').pop()}...`)

          // En Windows, múltiples estrategias para archivos bloqueados
          let attempts = 0
          const maxAttempts = 10 // Más intentos

          while (attempts < maxAttempts) {
            try {
              // Intentar con force: true primero
              fs.rmSync(cleanupPath, { recursive: true, force: true })
              console.log(`✅ ${cleanupPath.split('\\').pop()} limpiado exitosamente`)
              break
            } catch (error: any) {
              attempts++
              console.log(`Archivo bloqueado (intento ${attempts}/${maxAttempts}): ${error.code}`)

              if (attempts >= maxAttempts) {
                console.error(`❌ No se pudo limpiar ${cleanupPath} después de ${maxAttempts} intentos`)
                // En lugar de fallar, intentar recrear el directorio vacío
                try {
                  // Crear directorio vacío para sobrescribir
                  fs.mkdirSync(cleanupPath, { recursive: true })
                  console.log(`📁 Directorio recreado: ${cleanupPath.split('\\').pop()}`)
                } catch (mkdirError: any) {
                  console.error(`Error recreando directorio:`, mkdirError?.message || 'Error desconocido')
                }
                break
              }

              // Esperar progresivamente más tiempo
              const waitTime = Math.min(3000 + (attempts * 1000), 10000)
              console.log(`⏳ Esperando ${waitTime}ms antes del siguiente intento...`)
              await new Promise(resolve => setTimeout(resolve, waitTime))
            }
          }
        } else {
          console.log(`📁 ${cleanupPath.split('\\').pop()} no existe, omitiendo`)
        }
      } catch (error: any) {
        console.error(`Error procesando ${cleanupPath}:`, error.message)
      }
    }
  } catch (error: any) {
    console.error('Error general limpiando archivos:', error.message)
  }

  // Resetear estado completamente
  client = null
  isInitialized = false
  isReady = false
  currentQR = ''
  qrCountdown = 0
  lastActivity = Date.now()

  console.log('🧹 Sesión completamente reseteada')
  return { success: true }
}

export async function getWhatsAppStatus(): Promise<WhatsAppState> {
  let status: WhatsAppState['status'] = 'disconnected'
  let message = ''

  if (isReady) {
    status = 'ready'
    message = 'WhatsApp conectado y listo'
  } else if (isInitialized && currentQR) {
    status = 'waiting_qr'
    message = `Escanea el código QR (${qrCountdown}s restantes)`
  } else if (isInitialized) {
    status = 'connecting'
    message = 'Conectando a WhatsApp...'
  } else {
    status = 'disconnected'
    message = hasSessionFiles() ? 'Sesión guardada disponible' : 'WhatsApp desconectado'
  }

  return {
    status,
    qr: currentQR,
    countdown: qrCountdown,
    message,
    initialized: isInitialized,
    ready: isReady
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function sendWhatsAppMessage(phone: string, message: string): Promise<boolean> {
  console.log('🔄 Intentando enviar mensaje de WhatsApp...')
  console.log('Estado actual - client:', !!client, 'isReady:', isReady)

  if (!client || !isReady) {
    console.error('❌ WhatsApp client not ready - client:', !!client, 'isReady:', isReady)
    return false
  }

  try {
    // Pequeño delay para asegurar que el cliente esté completamente listo
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Limpiar el número de teléfono (remover espacios, guiones, etc.)
    const cleanPhone = phone.replace(/\D/g, '')

    // Asegurar que tenga el prefijo internacional
    const fullPhone = cleanPhone.startsWith('57') ? cleanPhone : `57${cleanPhone}`

    const chatId = fullPhone + '@c.us'
    console.log('📱 Enviando a:', chatId)

    // Verificar si el número es válido (con timeout)
    try {
      const isValid = await Promise.race([
        client.isRegisteredUser(chatId),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
      ])

      if (!isValid) {
        console.error('❌ Número de teléfono no registrado en WhatsApp:', fullPhone)
        return false
      }
    } catch (validationError) {
      console.warn('⚠️ No se pudo verificar el número, intentando enviar de todos modos:', validationError instanceof Error ? validationError.message : 'Error desconocido')
    }

    await client.sendMessage(chatId, message)
    console.log('✅ Mensaje de WhatsApp enviado exitosamente a:', fullPhone)
    lastActivity = Date.now()
    return true
  } catch (error) {
    console.error('❌ Error enviando mensaje de WhatsApp:', error)
    return false
  }
}