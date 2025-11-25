'use client'

import { useSession, signOut } from 'next-auth/react'
import { useState, useRef, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

interface AdminHeaderProps {
  variant?: 'floating' | 'inline'
}

export default function AdminHeader({ variant = 'floating' }: AdminHeaderProps) {
   const { data: session, status } = useSession()
   const pathname = usePathname()
   const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
   const [isSigningOut, setIsSigningOut] = useState(false)
   const [imageLoaded, setImageLoaded] = useState(false)
   const menuRef = useRef<HTMLDivElement>(null)

  // Cerrar menú al hacer click fuera
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
      setIsProfileMenuOpen(false)
    }
  }, [])

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [handleClickOutside])

  // Si no hay sesión de admin, mostrar botón de login
  if (status !== 'authenticated' || session?.user?.role !== 'admin') {
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Link
          href="/admin/login"
          className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-lg text-sm font-bold shadow-lg transition-all duration-300 flex items-center space-x-2 border-2 border-black hover:border-red-600 min-w-[180px]"
        >
          <motion.svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.3 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </motion.svg>
          <span>Panel Admin</span>
        </Link>
      </motion.div>
    )
  }

  const handleSignOut = async () => {
    if (isSigningOut) return

    try {
      setIsSigningOut(true)
      setIsProfileMenuOpen(false)
      await signOut({ callbackUrl: '/' })
    } catch (error) {
      console.error('Error signing out:', error)
      setIsSigningOut(false)
    }
  }


  const containerClasses = variant === 'floating'
    ? "fixed top-4 right-4 z-50"
    : "relative"

  const buttonClasses = "bg-transparent hover:bg-white/10 backdrop-blur-sm border-2 border-gray-300 hover:border-red-400 rounded-lg px-6 py-3 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 text-gray-700 hover:text-red-600 min-w-[180px]"

  return (
    <motion.div
      initial={variant === 'floating' ? { y: -100, opacity: 0 } : {}}
      animate={variant === 'floating' ? { y: 0, opacity: 1 } : {}}
      transition={variant === 'floating' ? { duration: 0.5 } : {}}
      className={containerClasses}
    >
      <div ref={menuRef} className="relative">
        {/* Botón de perfil */}
        <motion.button
          onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`flex items-center space-x-3 ${buttonClasses} group`}
        >
          {/* Avatar */}
          <div className="relative">
            <AnimatePresence mode="wait">
              {session.user.foto_perfil ? (
                <motion.div
                  key="profile-image"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="relative"
                >
                  <Image
                    src={session.user.foto_perfil}
                    alt="Foto de perfil"
                    width={40}
                    height={40}
                    className={`w-10 h-10 rounded-full object-cover border-2 border-red-200 transition-opacity duration-300 ${
                      imageLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => setImageLoaded(true)}
                    onError={() => setImageLoaded(true)}
                  />
                  {!imageLoaded && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center border-2 border-red-200"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                      />
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="default-avatar"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center border-2 border-red-200"
                >
                  <span className="text-white font-bold text-lg">
                    {session.user.nombre?.charAt(0)?.toUpperCase() || 'A'}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
            {/* Indicador online */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
              className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"
            />
          </div>

          {/* Info básica - solo en desktop y floating */}
          {variant === 'floating' && (
            <div className="hidden md:block text-left">
              <p className="text-sm font-bold text-black truncate max-w-32">
                {session.user.nombre || 'Administrador'}
              </p>
              <p className="text-xs text-gray-600">Admin</p>
            </div>
          )}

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
              className={`absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-sm border-2 border-gray-200 rounded-xl shadow-2xl overflow-hidden ${variant === 'floating' ? 'z-50' : 'z-40'}`}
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

                {pathname?.startsWith('/admin') && (
                  <Link
                    href="/"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center space-x-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    <span>Volver a la Página Principal</span>
                  </Link>
                )}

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
                  disabled={isSigningOut}
                  className="flex items-center space-x-3 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSigningOut ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  )}
                  <span>{isSigningOut ? 'Cerrando sesión...' : 'Cerrar Sesión'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}