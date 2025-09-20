'use client'

import { SessionProvider } from 'next-auth/react'

// Importar inicialización de WhatsApp (solo se ejecuta en servidor)
if (typeof window === 'undefined') {
  require('../lib/whatsapp-init')
}

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}