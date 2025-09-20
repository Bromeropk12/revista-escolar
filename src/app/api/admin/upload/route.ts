import { NextRequest, NextResponse } from 'next/server'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '@/lib/firebase'

export async function POST(request: NextRequest) {
  try {
    console.log('=== UPLOAD API CALLED ===')
    const formData = await request.formData()
    const file = formData.get('file') as File
    const basePath = formData.get('basePath') as string

    console.log('File received:', file?.name, 'Size:', file?.size, 'Type:', file?.type)
    console.log('Base path:', basePath)

    if (!file || !basePath) {
      console.error('Missing file or basePath')
      return NextResponse.json({ error: 'Archivo y ruta base requeridos' }, { status: 400 })
    }

    // Convertir File a Buffer para subida
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Generar nombre único
    const timestamp = Date.now()
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const fileName = `${timestamp}-${sanitizedName}`
    const fullPath = `${basePath}/${fileName}`

    // Subir a Firebase Storage
    const storageRef = ref(storage, fullPath)
    console.log('Uploading to path:', fullPath)
    console.log('Storage bucket:', storage.app.options.storageBucket)

    let downloadURL: string
    try {
      const uploadResult = await uploadBytes(storageRef, buffer)
      console.log('Upload successful, getting download URL...')
      downloadURL = await getDownloadURL(uploadResult.ref)
      console.log('Download URL obtained:', downloadURL)
    } catch (uploadError: unknown) {
      console.error('Firebase upload error:', uploadError)
      const error = uploadError as { code?: string; message?: string }
      console.error('Error code:', error.code)
      console.error('Error message:', error.message)
      throw uploadError
    }

    return NextResponse.json({
      url: downloadURL,
      path: fullPath,
      name: fileName
    })

  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json({ error: 'Error al subir archivo' }, { status: 500 })
  }
}