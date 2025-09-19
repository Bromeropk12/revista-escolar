import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from './firebase'

export async function uploadFile(file: File, path: string): Promise<string> {
  const storageRef = ref(storage, path)
  const snapshot = await uploadBytes(storageRef, file)
  const downloadURL = await getDownloadURL(snapshot.ref)
  return downloadURL
}

export async function uploadMultipleFiles(files: File[], basePath: string): Promise<string[]> {
  const urls: string[] = []
  for (const file of files) {
    const path = `${basePath}/${Date.now()}-${file.name}`
    const url = await uploadFile(file, path)
    urls.push(url)
  }
  return urls
}