'use client'

import { useSession, signOut } from 'next-auth/react'
import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'

export default function AdminHeader() {
  const { data: session, status } = useSession()
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Cerrar menú al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Solo mostrar si hay sesión de admin
  if (status !== 'authenticated' || session?.user?.role !== 'admin') {
    return null
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' })
  }

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-4 right-4 z-50"
    >
      <div ref={menuRef} className="relative">
        {/* Botón de perfil */}
        <motion.button
          onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center space-x-3 bg-white/95 backdrop-blur-sm border-2 border-gray-200 rounded-xl px-4 py-3 shadow-lg hover:shadow-xl transition-all duration-300 group"
        >
          {/* Avatar */}
          <div className="relative">
            {session.user.foto_perfil ? (
              <Image
                src={session.user.foto_perfil}
                alt="Foto de perfil"
                width={40}
                height={40}
                className="w-10 h-10 rounded-full object-cover border-2 border-red-200"
              />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center border-2 border-red-200">
                <span className="text-white font-bold text-lg">
                  {session.user.nombre?.charAt(0)?.toUpperCase() || 'A'}
                </span>
              </div>
            )}
            {/* Indicador online */}
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
          </div>

          {/* Info básica */}
          <div className="hidden md:block text-left">
            <p className="text-sm font-bold text-black truncate max-w-32">
              {session.user.nombre || 'Administrador'}
            </p>
            <p className="text-xs text-gray-600">Admin</p>
          </div>

          {/* Icono dropdown */}
          <motion.svg
            animate={{ rotate: isProfileMenuOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="w-4 h-4 text-gray-600 group-hover:text-red-600 transition-colors"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </motion.svg>
        </motion.button>

        {/* Menú desplegable */}
        <AnimatePresence>
          {isProfileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-sm border-2 border-gray-200 rounded-xl shadow-2xl overflow-hidden"
            >
              {/* Header del menú */}
              <div className="px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white">
                <p className="font-bold text-sm">{session.user.nombre || 'Administrador'}</p>
                <p className="text-xs opacity-90">{session.user.email}</p>
              </div>

              {/* Opciones del menú */}
              <div className="py-2">
                <Link
                  href="/admin/dashboard"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center space-x-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
                  </svg>
                  <span>Panel de Administración</span>
                </Link>

                <Link
                  href="/admin/profile"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center space-x-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Mi Perfil</span>
                </Link>

                <div className="border-t border-gray-200 my-2"></div>

                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-3 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  )
}