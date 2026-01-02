import { UTApi } from "uploadthing/server"
import { tryCatch } from "@dzrender/common"
import { createLogger } from "@dzrender/logger"

const log = createLogger("uploadthing")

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

    log.debug({ count: fileKeys.length }, "Deleting files from storage")

    const [error] = await tryCatch(utapi.deleteFiles(fileKeys))

    if (error) {
        log.error({ err: error, fileKeys }, "Failed to delete files")
        return {
            success: false,
            deletedKeys: [],
            failedUrls: urls,
        }
    }

    log.debug({ deletedCount: fileKeys.length }, "Files deleted successfully")

    return {
        success: true,
        deletedKeys: fileKeys,
        failedUrls,
    }
}

export async function uploadFromBuffer(
    data: Buffer | Uint8Array,
    filename: string,
    contentType: string = "image/png"
): Promise<{ url: string } | null> {
    const arrayBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer
    const blob = new Blob([arrayBuffer], { type: contentType })
    
    log.debug({ filename, contentType, sizeBytes: data.length }, "Uploading file to storage")

    const [error, result] = await tryCatch(
        utapi.uploadFiles(
            new File([blob], filename, { type: contentType })
        )
    )

    if (error) {
        log.error({ err: error, filename }, "Failed to upload file")
        return null
    }

    if (!result.data?.ufsUrl) {
        log.error({ filename }, "Upload succeeded but no URL returned")
        return null
    }

    log.debug({ filename, url: result.data.ufsUrl }, "File uploaded successfully")

    return { url: result.data.ufsUrl }
}
