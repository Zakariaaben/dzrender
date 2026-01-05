import { google, type GoogleGenerativeAIProviderOptions } from "@ai-sdk/google"
import { generateText } from "ai"
import {
  AI_MODEL_IDS,
  ASPECT_RATIOS_CONFIG,
  type AIModelId,
  type AspectRatioId,
  type GenerationTypeId,
  type ResolutionId,
} from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"
import { createLogger } from "@dzrender/logger"
import { buildGenerationPrompt } from "./prompt-builder"

const log = createLogger("ai-generation")

export interface GenerationResult {
  imageData: Uint8Array
  mediaType: string
  usage: {
    modelId: AIModelId
    inputTokens: number
    outputTokens: number
    totalTokens: number
  }
}

export interface GenerationInput {
  modelId: AIModelId
  sourceImages: Array<{ imageUrl: string; role: "source" | "additional" }>
  generationType: GenerationTypeId
  presets?: PresetsInput | null
  customPrompt?: string | null
  aspectRatio: AspectRatioId
  resolution: ResolutionId
}

export interface AIGenerationConfig {
  buildImageContextPrompt: (imageCount: number) => string
  noImageGeneratedError: string
  timeoutMs: number
}

const DEFAULT_CONFIG: AIGenerationConfig = {
  buildImageContextPrompt: (count) =>
    `\n\n### IMAGE CONTEXT:
You are provided with ${count} images.
- IMAGE 1 (First): This is the MAIN SOURCE image. You MUST transform this image.
- OTHER IMAGES: These are REFERENCE images for style, materials, or lighting ONLY.
CRITICAL: Do NOT transform the reference images. Only transform IMAGE 1.`,
  noImageGeneratedError:
    "AI did not generate an image. Please try again with different parameters.",
  timeoutMs: 120_000,
}

function mapAspectRatio(aspectRatioId: AspectRatioId) {
  const config = ASPECT_RATIOS_CONFIG[aspectRatioId]
  return config.ratio
}


type AspectRatioValue = "1:1" | "2:3" | "3:2" | "3:4" | "4:3" | "4:5" | "5:4" | "9:16" | "16:9" | "21:9"
type ImageSizeValue = "1K" | "2K" | "4K"

function mapResolutionToImageSize(resolution: ResolutionId): ImageSizeValue {
  return resolution
}

function buildGoogleProviderOptions(
  modelId: AIModelId,
  aspectRatio: string,
  resolution: ResolutionId
): GoogleGenerativeAIProviderOptions {
  const supportsImageSize = modelId === AI_MODEL_IDS.GEMINI_3_PRO_IMAGE_PREVIEW

  const imageConfig = supportsImageSize
    ? {
      aspectRatio: aspectRatio as AspectRatioValue,
      imageSize: mapResolutionToImageSize(resolution),
    }
    : {
      aspectRatio: aspectRatio as AspectRatioValue,
    }

  return {
    imageConfig,
    responseModalities: ["IMAGE"],
  }
}

export async function generateArchitecturalRender(
  input: GenerationInput,
  config: AIGenerationConfig = DEFAULT_CONFIG,
): Promise<GenerationResult> {
  const model = google(input.modelId)

  const basePrompt = buildGenerationPrompt({
    generationType: input.generationType,
    presets: input.presets,
    customPrompt: input.customPrompt,
  })
  const aspectRatio = mapAspectRatio(input.aspectRatio)
  const googleOptions = buildGoogleProviderOptions(input.modelId, aspectRatio, input.resolution)

  // Ensure the "source" image is always first, as the prompt expects it
  const sortedImages = [...input.sourceImages].sort((a, b) => {
    if (a.role === "source" && b.role !== "source") return -1
    if (a.role !== "source" && b.role === "source") return 1
    return 0
  })

  const imageContextPrompt =
    sortedImages.length > 1
      ? config.buildImageContextPrompt(sortedImages.length)
      : ""

  const mappingInstruction = sortedImages.length > 1
    ? "\n\nIMPORTANT: When the instructions below refer to 'the provided image', 'the source', or 'the plan', they are referring EXCLUSIVELY to IMAGE 1."
    : ""

  const fullPrompt = `${imageContextPrompt}${mappingInstruction}\n\n${basePrompt}`

  log.debug({
    modelId: input.modelId,
    generationType: input.generationType,
    aspectRatio: input.aspectRatio,
    resolution: input.resolution,
    imageCount: sortedImages.length,
    promptLength: fullPrompt.length,
  }, "Starting AI generation")

  const result = await generateText({
    model,
    abortSignal: AbortSignal.timeout(config.timeoutMs),
    providerOptions: {
      google: googleOptions,
    },
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: "I am providing you with images for an architectural rendering task. Please follow the instructions carefully." },
          ...sortedImages.flatMap((img, index) => [
            {
              type: "text" as const,
              text: `\n\n### IMAGE ${index + 1} (${img.role === 'source' ? 'MAIN SOURCE' : 'REFERENCE'}):`
            },
            { type: "image" as const, image: new URL(img.imageUrl) }
          ]),
          { type: "text", text: `\n\n### INSTRUCTIONS:\n${fullPrompt}` },
        ]
      },
    ],
  })


  const imageFile = result.files?.find((f) => f.mediaType.startsWith("image/"))

  if (!imageFile) {
    log.error({ modelId: input.modelId, generationType: input.generationType }, "AI did not generate an image")
    throw new Error(config.noImageGeneratedError)
  }

  log.debug({
    modelId: input.modelId,
    mediaType: imageFile.mediaType,
    inputTokens: result.totalUsage.inputTokens,
    outputTokens: result.totalUsage.outputTokens,
  }, "AI generation completed")

  return {
    imageData: imageFile.uint8Array,
    mediaType: imageFile.mediaType,
    usage: {
      modelId: input.modelId,
      inputTokens: result.totalUsage.inputTokens || 0,
      outputTokens: result.totalUsage.outputTokens || 0,
      totalTokens: result.totalUsage.totalTokens || 0,
    },
  }
}

export { DEFAULT_CONFIG as AI_GENERATION_DEFAULT_CONFIG }
