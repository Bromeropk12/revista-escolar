export interface PasswordValidationResult {
  isValid: boolean
  errors: string[]
  strength: 'weak' | 'medium' | 'strong'
}

export function validatePassword(password: string): PasswordValidationResult {
  const errors: string[] = []
  let score = 0

  // Requisitos mínimos
  if (password.length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres')
  } else {
    score += 1
  }

  // Verificar tipos de caracteres
  const hasLowercase = /[a-z]/.test(password)
  const hasUppercase = /[A-Z]/.test(password)
  const hasNumbers = /\d/.test(password)
  const hasSymbols = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)

  const typesCount = [hasLowercase, hasUppercase, hasNumbers, hasSymbols].filter(Boolean).length

  if (typesCount < 3) {
    errors.push('La contraseña debe contener al menos 3 de los siguientes tipos: mayúsculas, minúsculas, números, símbolos')
  } else {
    score += typesCount - 2 // Bonus por tipos adicionales
  }

  // Verificar patrones débiles comunes
  const commonPatterns = [
    /^password/i,
    /^123456/,
    /^qwerty/i,
    /^admin/i,
    /^user/i,
    /^login/i,
  ]

  const hasCommonPattern = commonPatterns.some(pattern => pattern.test(password))
  if (hasCommonPattern) {
    errors.push('La contraseña contiene patrones comunes que son fáciles de adivinar')
    score = Math.max(0, score - 1)
  }

  // Verificar secuencias repetidas
  const hasRepeatedChars = /(.)\1{2,}/.test(password)
  if (hasRepeatedChars) {
    errors.push('La contraseña no debe contener caracteres repetidos consecutivos')
    score = Math.max(0, score - 1)
  }

  // Calcular fuerza
  let strength: 'weak' | 'medium' | 'strong' = 'weak'
  if (score >= 3) {
    strength = 'strong'
  } else if (score >= 2) {
    strength = 'medium'
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  }
}

export function getPasswordRequirements(): string[] {
  return [
    'Mínimo 8 caracteres',
    'Al menos 3 de los siguientes tipos: mayúsculas, minúsculas, números, símbolos',
    'No contener patrones comunes (password, 123456, qwerty, etc.)',
    'No contener caracteres repetidos consecutivos',
  ]
}

export function generateSecurePassword(length: number = 12): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const numbers = '0123456789'
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?'

  const allChars = lowercase + uppercase + numbers + symbols
  let password = ''

  // Asegurar al menos un caracter de cada tipo
  password += lowercase[Math.floor(Math.random() * lowercase.length)]
  password += uppercase[Math.floor(Math.random() * uppercase.length)]
  password += numbers[Math.floor(Math.random() * numbers.length)]
  password += symbols[Math.floor(Math.random() * symbols.length)]

  // Completar el resto de la contraseña
  for (let i = 4; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)]
  }

  // Mezclar los caracteres
  return password.split('').sort(() => Math.random() - 0.5).join('')
}