import { useState, useCallback } from 'react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

interface ImageToExport {
    url: string
    filename: string
}

interface UseZipExportOptions {
    zipFilename?: string
    onSuccess?: () => void
    onError?: (error: Error) => void
}

interface UseZipExportReturn {
    exportToZip: (images: ImageToExport[]) => Promise<void>
    isExporting: boolean
    progress: number
}

export function useZipExport(options: UseZipExportOptions = {}): UseZipExportReturn {
    const { zipFilename = 'images.zip', onSuccess, onError } = options
    const [isExporting, setIsExporting] = useState(false)
    const [progress, setProgress] = useState(0)

    const exportToZip = useCallback(async (images: ImageToExport[]) => {
        if (images.length === 0) {
            onError?.(new Error('Aucune image à exporter'))
            return
        }

        setIsExporting(true)
        setProgress(0)

        try {
            const zip = new JSZip()
            const folder = zip.folder('images')
            
            if (!folder) {
                throw new Error('Impossible de créer le dossier ZIP')
            }

            const total = images.length
            let completed = 0

            const fetchPromises = images.map(async ({ url, filename }) => {
                try {
                    const response = await fetch(url)
                    if (!response.ok) {
                        console.warn(`Failed to fetch: ${url}`)
                        return
                    }
                    const blob = await response.blob()
                    folder.file(filename, blob)
                } catch (err) {
                    console.warn(`Error fetching ${url}:`, err)
                } finally {
                    completed++
                    setProgress(Math.round((completed / total) * 80))
                }
            })

            await Promise.all(fetchPromises)

            setProgress(85)

            const content = await zip.generateAsync({ 
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            }, (metadata) => {
                setProgress(85 + Math.round(metadata.percent * 0.15))
            })

            setProgress(100)

            saveAs(content, zipFilename)
            
            onSuccess?.()
        } catch (error) {
            onError?.(error instanceof Error ? error : new Error('Erreur lors de l\'export'))
        } finally {
            setIsExporting(false)
            setProgress(0)
        }
    }, [zipFilename, onSuccess, onError])

    return {
        exportToZip,
        isExporting,
        progress,
    }
}
