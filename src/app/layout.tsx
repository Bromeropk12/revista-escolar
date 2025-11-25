import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Revista Académica Digital | Programa Talentos - Colegio San Francisco IED',
  description: 'Plataforma dedicada a visibilizar los logros y experiencias pedagógicas de estudiantes con talentos excepcionales en el Colegio San Francisco IED.',
  keywords: [
    'revista académica',
    'educación',
    'estudiantes talentosos',
    'colegio san francisco',
    'programa talentos',
    'experiencias pedagógicas',
    'portafolios estudiantiles'
  ],
  authors: [{ name: 'Colegio San Francisco IED' }],
  creator: 'Colegio San Francisco IED',
  publisher: 'Colegio San Francisco IED',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://tu-dominio.com'), // Reemplaza con tu dominio real
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Revista Académica Digital | Programa Talentos',
    description: 'Plataforma dedicada a visibilizar los logros y experiencias pedagógicas de estudiantes con talentos excepcionales.',
    url: '/',
    siteName: 'Revista Académica Digital',
    locale: 'es_CO',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Revista Académica Digital | Programa Talentos',
    description: 'Plataforma dedicada a visibilizar los logros y experiencias pedagógicas de estudiantes con talentos excepcionales.',
    creator: '@colegio_sf_ied',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/logo.jpeg',
    shortcut: '/logo.jpeg',
    apple: '/logo.jpeg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
