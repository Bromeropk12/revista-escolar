import fs from 'fs'
import path from 'path'

export interface GalleryImage {
  id: string
  url: string
  title?: string
  description?: string
}

const GALLERY_FILE_PATH = path.join(process.cwd(), 'gallery-data.json')

export async function getGalleryImages(): Promise<GalleryImage[]> {
  try {
    const fileContents = fs.readFileSync(GALLERY_FILE_PATH, 'utf8')
    return JSON.parse(fileContents)
  } catch (error) {
    console.error('Error reading gallery data:', error)
    return []
  }
}

export async function saveGalleryImages(images: GalleryImage[]): Promise<boolean> {
  try {
    fs.writeFileSync(GALLERY_FILE_PATH, JSON.stringify(images, null, 2))
    return true
  } catch (error) {
    console.error('Error saving gallery data:', error)
    return false
  }
}

export async function addGalleryImage(image: Omit<GalleryImage, 'id'>): Promise<GalleryImage | null> {
  try {
    const images = await getGalleryImages()
    const newImage: GalleryImage = {
      ...image,
      id: Date.now().toString()
    }
    images.push(newImage)
    const saved = await saveGalleryImages(images)
    return saved ? newImage : null
  } catch (error) {
    console.error('Error adding gallery image:', error)
    return null
  }
}

export async function updateGalleryImage(id: string, updates: Partial<GalleryImage>): Promise<boolean> {
  try {
    const images = await getGalleryImages()
    const index = images.findIndex(img => img.id === id)
    if (index === -1) return false

    images[index] = { ...images[index], ...updates }
    return await saveGalleryImages(images)
  } catch (error) {
    console.error('Error updating gallery image:', error)
    return false
  }
}

export async function deleteGalleryImage(id: string): Promise<boolean> {
  try {
    const images = await getGalleryImages()
    const filteredImages = images.filter(img => img.id !== id)
    return await saveGalleryImages(filteredImages)
  } catch (error) {
    console.error('Error deleting gallery image:', error)
    return false
  }
}

export async function reorderGalleryImages(newOrder: GalleryImage[]): Promise<boolean> {
  try {
    return await saveGalleryImages(newOrder)
  } catch (error) {
    console.error('Error reordering gallery images:', error)
    return false
  }
}