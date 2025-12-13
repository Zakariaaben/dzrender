import { UTApi } from "uploadthing/server"
import { tryCatch } from "@dzrender/common"

export const utapi = new UTApi()

export function extractFileKey(url: string) {
    try {
        const urlObj = new URL(url)
        const pathParts = urlObj.pathname.split("/")
        const fIndex = pathParts.indexOf("f")
        if (fIndex !== -1 && pathParts[fIndex + 1]) {
            return pathParts[fIndex + 1]
        }
        return null
    } catch {
        return null
    }
}

export async function deleteUploadThingFiles(urls: string[]): Promise<{
    success: boolean
    deletedKeys: string[]
    failedUrls: string[]
}> {
    const fileKeys: string[] = []
    const failedUrls: string[] = []

    for (const url of urls) {
        const key = extractFileKey(url)
        if (key) {
            fileKeys.push(key)
        } else {
            failedUrls.push(url)
        }
    }

    if (fileKeys.length === 0) {
        return {
            success: failedUrls.length === 0,
            deletedKeys: [],
            failedUrls,
        }
    }

    const [error] = await tryCatch(utapi.deleteFiles(fileKeys))

    if (error) {
        console.error("[UploadThing] Failed to delete files:", error)
        return {
            success: false,
            deletedKeys: [],
            failedUrls: urls,
        }
    }

    return {
        success: true,
        deletedKeys: fileKeys,
        failedUrls,
    }
}
