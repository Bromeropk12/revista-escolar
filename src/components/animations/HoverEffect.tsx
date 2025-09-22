'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface HoverEffectProps {
  children: ReactNode
  scale?: number
  className?: string
}

export function HoverEffect({
  children,
  scale = 1.05,
  className = ''
}: HoverEffectProps) {
  return (
    <motion.div
      whileHover={{ scale }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}