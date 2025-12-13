import { google } from "@ai-sdk/google"
import { generateText } from "ai"
import { ASPECT_RATIOS_CONFIG, type AspectRatioId, type GenerationTypeId } from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"
import { buildGenerationPrompt } from "./prompt-builder"

/**
 * Map our aspect ratio IDs to Gemini-supported aspect ratios
 * Gemini supports: 1:1, 3:4, 4:3, 9:16, 16:9
 */
function mapAspectRatioToGemini(aspectRatioId: AspectRatioId): string {
    const config = ASPECT_RATIOS_CONFIG[aspectRatioId]
    // Our ratios already match Gemini's supported ratios
    return config.ratio
}

/**
 * Result of AI image generation
 */
export interface GenerationResult {
    imageData: Uint8Array
    mediaType: string
}

/**
 * Input for AI image generation
 */
export interface GenerationInput {
    /** Source images (URLs) to transform */
    sourceImages: Array<{ imageUrl: string; role: "source" | "additional" }>
    /** Type of generation (facade_render, plan_2d_to_3d, etc.) */
    generationType: GenerationTypeId
    /** Selected presets (style, lighting, etc.) */
    presets?: PresetsInput | null
    /** User's custom prompt */
    customPrompt?: string | null
    /** Desired aspect ratio */
    aspectRatio: AspectRatioId
}

/**
 * Generate an architectural render using Google Gemini 2.5 Flash Image
 * 
 * This function:
 * 1. Builds a comprehensive prompt from generation type, presets, and custom prompt
 * 2. Sends the source images along with the prompt to Gemini
 * 3. Returns the generated image data
 * 
 * @throws Error if no image is generated or if the API call fails
 */
export async function generateArchitecturalRender(
    input: GenerationInput
): Promise<GenerationResult> {
    // Build the complete prompt
    const prompt = buildGenerationPrompt({
        generationType: input.generationType,
        presets: input.presets,
        customPrompt: input.customPrompt,
    })

    // Get aspect ratio for the output
    const aspectRatio = mapAspectRatioToGemini(input.aspectRatio)

    // Prepare image content parts
    const imageContents = input.sourceImages.map((img) => ({
        type: "image" as const,
        image: new URL(img.imageUrl),
    }))

    // Add context about the image role if there are additional images
    const imageContextPrompt = input.sourceImages.length > 1
        ? `\n\nYou are provided with ${input.sourceImages.length} images. The first image is the main source image to transform. Additional images are reference images for style or context.`
        : ""

    // Call Gemini 2.5 Flash Image
    const result = await generateText({
        model: google("gemini-2.5-flash-preview-05-20"),
        messages: [
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: `${prompt}${imageContextPrompt}\n\nGenerate an image with aspect ratio ${aspectRatio}.`,
                    },
                    ...imageContents,
                ],
            },
        ],
    })

    // Extract the generated image from result.files
    const imageFile = result.files?.find((f) => f.mediaType.startsWith("image/"))

    if (!imageFile) {
        throw new Error("AI did not generate an image. Please try again with different parameters.")
    }

    return {
        imageData: imageFile.uint8Array,
        mediaType: imageFile.mediaType,
    }
}
