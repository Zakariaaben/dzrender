import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { tryCatch } from "@dzrender/common"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function downloadImage(url: string, filename?: string): Promise<boolean> {
  const [error, response] = await tryCatch(fetch(url))
  
  if (error || !response.ok) {
    console.error('Download failed:', error)
    return false
  }
  
  const [blobError, blob] = await tryCatch(response.blob())
  
  if (blobError || !blob) {
    console.error('Download failed:', blobError)
    return false
  }
  
  const blobUrl = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = blobUrl
  link.download = filename || `dzrender-${Date.now()}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  URL.revokeObjectURL(blobUrl)
  return true
}
