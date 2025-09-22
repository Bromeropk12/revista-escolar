'use client'

import { motion } from 'framer-motion'

interface SkeletonLoaderProps {
  className?: string
}

export function SkeletonLoader({ className = '' }: SkeletonLoaderProps) {
  return (
    <div className={`animate-pulse ${className}`}>
      <div className="bg-gray-300 h-48 rounded-t-lg"></div>
      <div className="p-6 space-y-4">
        <div className="bg-gray-300 h-4 rounded w-3/4"></div>
        <div className="bg-gray-300 h-4 rounded w-1/2"></div>
        <div className="bg-gray-300 h-4 rounded w-full"></div>
        <div className="bg-gray-300 h-4 rounded w-2/3"></div>
        <div className="flex justify-between items-center pt-4">
          <div className="bg-gray-300 h-4 rounded w-1/4"></div>
          <div className="bg-gray-300 h-4 rounded w-1/3"></div>
        </div>
      </div>
    </div>
  )
}

export function ArticleSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: 6 }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <SkeletonLoader className="bg-white border-2 border-gray-300 shadow-lg overflow-hidden" />
        </motion.div>
      ))}
    </div>
  )
}