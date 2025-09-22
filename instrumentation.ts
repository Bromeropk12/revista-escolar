import { initWhatsAppOnStartup } from './src/lib/whatsapp-init'

export async function register() {
  // Inicializar WhatsApp al arranque del servidor
  await initWhatsAppOnStartup()
}