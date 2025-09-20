export async function uploadMultipleFiles(files: File[], basePath: string): Promise<string[]> {
  const urls: string[] = []

  for (const file of files) {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('basePath', basePath)

      // Usar Supabase Storage en lugar de Firebase
      const response = await fetch('/api/admin/upload-supabase', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Upload failed: ${errorData.error || response.statusText}`)
      }

      const data = await response.json()
      urls.push(data.url)
    } catch (error) {
      console.error('Error uploading file:', file.name, error)
      throw error
    }
  }

  return urls
}