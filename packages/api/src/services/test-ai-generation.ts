import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { resolve } from "node:path"
import { generateArchitecturalRender, type AIGenerationConfig } from "./ai-generation"
import { uploadFromBuffer } from "./uploadthing"
import type { AspectRatioId, GenerationTypeId, ResolutionId, AIModelId } from "@dzrender/config"
import { AI_MODEL_IDS } from "@dzrender/config"
import { tryCatch } from "@dzrender/common"

const DEFAULT_URL = "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800"

const modelId = (process.env.GOOGLE_MODEL || AI_MODEL_IDS.GEMINI_3_PRO_IMAGE_PREVIEW) as AIModelId

const TEST_CONFIG: AIGenerationConfig = {
    buildImageContextPrompt: (count) =>
        `\n\n### IMAGE CONTEXT:
You are provided with ${count} images.
- IMAGE 1 (First): This is the MAIN SOURCE image. You MUST transform this image.
- OTHER IMAGES: These are REFERENCE images for style, materials, or lighting ONLY.
CRITICAL: Do NOT transform the reference images. Only transform IMAGE 1.`,
    noImageGeneratedError:
        "AI did not generate an image. Please try again with different parameters.",
    timeoutMs: 180_000,
}

/**
 * Test AI Generation Service
 * 
 * Usage:
 *   bun run test:ai                                        # Uses default URL
 *   bun run test:ai <url>                                  # Uses remote URL
 *   bun run test:ai <path/to/local/image>                  # Uploads local file first
 * 
 * Options (via environment variables):
 *   GOOGLE_MODEL=gemini-3-pro-image-preview               # Model to use
 *   GENERATION_TYPE=facade_render|plan_2d_to_3d|...       # Default: plan_2d_to_3d
 *   ASPECT_RATIO=landscape_16_9|portrait_9_16|square|...  # Default: landscape_16_9
 *   RESOLUTION=2K|4K                                       # Default: 2K
 *   CUSTOM_PROMPT="your prompt here"                       # Optional custom prompt
 */
async function testGeneration(imageSource: string) {
    console.log("🚀 Testing AI Generation Service\n")
    console.log("Source:", imageSource)
    console.log("Model:", modelId)

    let imageUrl: string

    const isLocalFile = !imageSource.startsWith("http")

    if (isLocalFile) {
        console.log("\n📁 Processing local file...")

        const filePath = resolve(imageSource)
        if (!existsSync(filePath)) {
            console.error(`❌ File not found: ${filePath}`)
            process.exit(1)
        }

        const imageData = readFileSync(filePath)
        const ext = filePath.split(".").pop()?.toLowerCase()
        const mimeType = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`

        console.log(`   Loaded: ${filePath}`)
        console.log(`   Size: ${(imageData.length / 1024).toFixed(2)} KB`)
        console.log(`   Type: ${mimeType}`)

        console.log("\n☁️  Uploading to UploadThing...")
        const uploadResult = await uploadFromBuffer(
            imageData,
            `test-input-${Date.now()}.${ext}`,
            mimeType
        )

        if (!uploadResult) {
            console.error("❌ Failed to upload file to UploadThing")
            process.exit(1)
        }

        imageUrl = uploadResult.url
        console.log(`   ✓ Uploaded: ${imageUrl}`)
    } else {
        imageUrl = imageSource
    }

    const generationType = (process.env.GENERATION_TYPE || "plan_2d_to_3d") as GenerationTypeId
    const aspectRatio = (process.env.ASPECT_RATIO || "landscape_16_9") as AspectRatioId
    const resolution = (process.env.RESOLUTION || "2K") as ResolutionId
    const customPrompt = process.env.CUSTOM_PROMPT || null

    console.log("\n🎨 Generating image...")
    console.log(`   Type: ${generationType}`)
    console.log(`   Aspect Ratio: ${aspectRatio}`)
    console.log(`   Resolution: ${resolution}`)
    if (customPrompt) {
        console.log(`   Custom Prompt: ${customPrompt}`)
    }

    const [error, result] = await tryCatch(
        generateArchitecturalRender(
            {
                modelId,
                sourceImages: [{ imageUrl, role: "source" }],
                generationType,
                aspectRatio,
                resolution,
                presets: null,
                customPrompt,
            },
            TEST_CONFIG
        )
    )

    if (error || !result) {
        console.error("\n❌ Generation failed!")
        console.error(error)
        process.exit(1)
    }

    console.log("\n✅ Generation successful!")
    console.log(`   Media Type: ${result.mediaType}`)
    console.log(`   Size: ${(result.imageData.length / 1024).toFixed(2)} KB`)
    console.log(`   Usage:`)
    console.log(`     Model: ${result.usage.modelId}`)
    console.log(`     Input Tokens: ${result.usage.inputTokens}`)
    console.log(`     Output Tokens: ${result.usage.outputTokens}`)
    console.log(`     Total Tokens: ${result.usage.totalTokens}`)

    const ext = result.mediaType.split("/")[1] || "png"
    const outputPath = `./test-output-${Date.now()}.${ext}`
    writeFileSync(outputPath, result.imageData)
    console.log(`   💾 Saved to: ${outputPath}`)

    console.log("\n🎉 Test completed successfully!")
}

const imageSource = process.argv[2] || DEFAULT_URL
testGeneration(imageSource)
