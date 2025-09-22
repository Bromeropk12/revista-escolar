// Inicialización de WhatsApp al arranque del servidor
import { initializeWhatsApp } from './whatsapp'

export async function initWhatsAppOnStartup() {
  console.log('🚀 Inicializando WhatsApp al arranque del servidor...')

  try {
    // Solo inicializar si estamos en el servidor
    if (typeof window === 'undefined') {
      await initializeWhatsApp()
      console.log('✅ WhatsApp inicializado correctamente al arranque')
    }
  } catch (error) {
    console.error('❌ Error inicializando WhatsApp al arranque:', error)
  }
}