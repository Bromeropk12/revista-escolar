// Constantes globales de la aplicación

export const APP_CONFIG = {
  name: 'Revista Académica Digital',
  description: 'Programa Talentos • Colegio San Francisco IED',
  version: '1.0.0',
} as const

export const API_ROUTES = {
  auth: {
    verify: '/api/auth/verify',
    session: '/api/auth/session',
    signin: '/api/auth/signin',
    signout: '/api/auth/signout',
  },
  admin: {
    profile: '/api/admin/profile',
    profilePassword: '/api/admin/profile/password',
    upload: '/api/admin/upload-supabase',
    articles: '/api/admin/articulos',
    articlesOrder: '/api/admin/articulos/orden',
  },
} as const

export const UI_CONFIG = {
  toastDuration: 5000,
  debounceDelay: 300,
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
} as const

export const ERROR_MESSAGES = {
  network: 'Error de conexión. Verifica tu conexión a internet.',
  server: 'Error interno del servidor. Inténtalo de nuevo.',
  unauthorized: 'No tienes permisos para realizar esta acción.',
  validation: 'Los datos proporcionados no son válidos.',
  fileTooLarge: 'El archivo es demasiado grande.',
  invalidFileType: 'Tipo de archivo no permitido.',
} as const

export const SUCCESS_MESSAGES = {
  profileUpdated: 'Perfil actualizado correctamente',
  passwordChanged: 'Contraseña cambiada correctamente',
  loginSuccess: 'Inicio de sesión exitoso',
  logoutSuccess: 'Sesión cerrada correctamente',
} as const