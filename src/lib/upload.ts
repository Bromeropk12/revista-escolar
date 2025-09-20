import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from './firebase'
import imageCompression from 'browser-image-compression'

export async function uploadFile(file: File, path: string): Promise<string> {
  let fileToUpload = file

  // Comprimir imágenes antes de subir
  if (file.type.startsWith('image/')) {
    try {
      const options = {
        maxSizeMB: 1, // Máximo 1MB
        maxWidthOrHeight: 1920, // Máximo 1920px
        useWebWorker: true,
      }
      fileToUpload = await imageCompression(file, options)
    } catch (error) {
      console.warn('Error compressing image:', error)
      // Continuar con el archivo original si falla la compresión
    }
  }

  const storageRef = ref(storage, path)
  const snapshot = await uploadBytes(storageRef, fileToUpload)
  const downloadURL = await getDownloadURL(snapshot.ref)
  return downloadURL
}

export async function uploadMultipleFiles(files: File[], basePath: string): Promise<string[]> {
  const urls: string[] = []
  for (const file of files) {
    const timestamp = Date.now()
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const path = `${basePath}/${timestamp}-${sanitizedName}`
    const url = await uploadFile(file, path)
    urls.push(url)
  }
  return urls
}