import { google, type GoogleGenerativeAIProviderOptions } from "@ai-sdk/google"
import { generateText } from "ai"
import {
  ASPECT_RATIOS_CONFIG,
  type AIModelId,
  type AspectRatioId,
  type GenerationTypeId,
  type ResolutionId,
} from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"
import { buildGenerationPrompt } from "./prompt-builder"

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
    `\n\nYou are provided with ${count} images.
   The first image is the main source image to transform. 
   Additional images are reference images for style or context.`,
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
  const model = google(input.modelId)
  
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
    model,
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
    usage: {
      modelId: input.modelId,
      inputTokens: result.totalUsage.inputTokens || 0,
      outputTokens: result.totalUsage.outputTokens || 0,
      totalTokens: result.totalUsage.totalTokens || 0,
    },
  }
}

export { DEFAULT_CONFIG as AI_GENERATION_DEFAULT_CONFIG }
