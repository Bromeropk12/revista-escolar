// Inicialización de WhatsApp para el servidor
import { initializeWhatsApp } from './whatsapp'

// Inicializar WhatsApp solo en el servidor
if (typeof window === 'undefined') {
  console.log('Inicializando cliente de WhatsApp...')
  initializeWhatsApp()
}