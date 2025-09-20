export async function uploadMultipleFiles(files: File[], basePath: string): Promise<string[]> {
  const urls: string[] = []

  for (const file of files) {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('basePath', basePath)

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`)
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