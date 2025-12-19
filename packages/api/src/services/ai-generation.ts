import { google, type GoogleGenerativeAIProviderOptions } from "@ai-sdk/google"
import type { LanguageModel } from "ai"
import { generateText } from "ai"
import {
  ASPECT_RATIOS_CONFIG,
  type AspectRatioId,
  type GenerationTypeId,
  type ResolutionId,
} from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"
import { buildGenerationPrompt } from "./prompt-builder"

export interface GenerationResult {
  imageData: Uint8Array
  mediaType: string
}

export interface GenerationInput {
  sourceImages: Array<{ imageUrl: string; role: "source" | "additional" }>
  generationType: GenerationTypeId
  presets?: PresetsInput | null
  customPrompt?: string | null
  aspectRatio: AspectRatioId
  resolution: ResolutionId
}

export interface AIGenerationConfig {
  model: LanguageModel
  buildImageContextPrompt: (imageCount: number) => string
  noImageGeneratedError: string
  /** Timeout in milliseconds for AI API calls. Default: 120000 (2 minutes) */
  timeoutMs: number
}

const DEFAULT_CONFIG: AIGenerationConfig = {
  model: google("gemini-3-pro-image-preview"),
  // model: google("gemini-2.5-pro-image-preview"),
  buildImageContextPrompt: (count) =>
    `\n\nYou are provided with ${count} images. The first image is the main source image to transform. Additional images are reference images for style or context.`,
  noImageGeneratedError:
    "AI did not generate an image. Please try again with different parameters.",
  timeoutMs: 120_000,
}

function mapAspectRatio(aspectRatioId: AspectRatioId) {
  const config = ASPECT_RATIOS_CONFIG[aspectRatioId]
  return config.ratio
}


function mapResolutionToImageSize(resolution: ResolutionId) {
  return resolution
}

export async function generateArchitecturalRender(
  input: GenerationInput,
  config: AIGenerationConfig = DEFAULT_CONFIG,
): Promise<GenerationResult> {
  const basePrompt = buildGenerationPrompt({
    generationType: input.generationType,
    presets: input.presets,
    customPrompt: input.customPrompt,
  })
  const aspectRatio = mapAspectRatio(input.aspectRatio)
  const imageSize = mapResolutionToImageSize(input.resolution)

  const imageContents = input.sourceImages.map((img) => ({
    type: "image" as const,
    image: new URL(img.imageUrl),
  }))

  const imageContextPrompt =
    input.sourceImages.length > 1
      ? config.buildImageContextPrompt(input.sourceImages.length)
      : ""

  const fullPrompt = `${basePrompt}${imageContextPrompt}`

  const result = await generateText({
    model: config.model,
    abortSignal: AbortSignal.timeout(config.timeoutMs),
    providerOptions: {
      google: {
        imageConfig: {
          aspectRatio: aspectRatio,
          imageSize: imageSize,
        },
        responseModalities: ["IMAGE"],
      } satisfies GoogleGenerativeAIProviderOptions
    },
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: fullPrompt },
          ...imageContents,
        ],
      },
    ],
  })

  const imageFile = result.files?.find((f) => f.mediaType.startsWith("image/"))

  if (!imageFile) {
    throw new Error(config.noImageGeneratedError)
  }

  return {
    imageData: imageFile.uint8Array,
    mediaType: imageFile.mediaType,
  }
}

export { DEFAULT_CONFIG as AI_GENERATION_DEFAULT_CONFIG }
