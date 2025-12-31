import * as React from "react"
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Wand2, Loader2, Sparkles, FolderOpen, Check, ChevronsUpDown } from "lucide-react"
import { toast } from "sonner"
import {
  GenerationTypeSelector,
  AspectRatioSelector,
  ResolutionSelector,
  ModelSelector,
  ImageUploader,
  PromptInput,
  PreviewPanel
} from "@/features/generation"
import { useTRPC } from "@/utils/trpc"
import { useQuery } from "@tanstack/react-query"
import { useCreateGeneration } from "@/hooks/use-create-generation"
import { useGenerationStatus } from "@/hooks/use-generation-status"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { cn } from "@/lib/utils"
import { calculateGenerationCredits, getDefaultModelId, findOptimalAspectRatio, type AspectRatioId } from "@dzrender/config/client"
import { createGenerationInputSchema } from "@dzrender/schemas"
import { z } from "zod"

export const Route = createFileRoute('/dashboard/_navbar/create')({
  component: RouteComponent,
})

function RouteComponent() {
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null)
  const [optimalAspectRatio, setOptimalAspectRatio] = React.useState<AspectRatioId | null>(null)

  const trpc = useTRPC()
  const createGenerationMutation = useCreateGeneration()
  const { data: projects } = useQuery(trpc.projects.getAll.queryOptions())

  // Polling hook for tracking generation status
  const {
    startPolling,
    reset: resetPolling,
    isPolling,
  } = useGenerationStatus({
    onComplete: (resultImageUrl) => {
      setGeneratedImage(resultImageUrl)
      toast.success("Génération terminée !")
    },
    onFailed: () => {
      toast.error("La génération a échoué. Vos crédits ont été remboursés.")
    },
    onTimeout: () => {
      toast.error("La génération a pris trop de temps. Veuillez vérifier vos générations.")
    },
  })

  const form = useForm({
    defaultValues: {
      type: "plan_2d_to_3d",
      resolution: "2K",
      aspectRatio: "landscape",
      modelId: getDefaultModelId(),
      projectId: undefined,
      parentId: undefined,
      images: [],
      presets: undefined,
      prompt: undefined,

    } as z.input<typeof createGenerationInputSchema>,
    onSubmit: async ({ value }) => {
      // Validate we have an image
      if (!value.images.length || !value.images[0]?.imageUrl) {
        toast.error("Veuillez uploader une image source")
        return
      }

      setGeneratedImage(null)

      try {
        toast.info("Création de la génération...")
        const result = await createGenerationMutation.mutateAsync({
          type: value.type,
          resolution: value.resolution,
          aspectRatio: value.aspectRatio,
          modelId: value.modelId,
          images: value.images,
          prompt: value.prompt || undefined,
          projectId: value.projectId || undefined,
          presets: value.presets,
        })

        toast.success(`Génération lancée ! ${result.cost} crédits utilisés. Solde: ${result.remainingCredits}`)

        // Start polling for generation status
        startPolling(result.generationId)

      } catch (error) {
        console.error("Generation error:", error)
        toast.error(error instanceof Error ? error.message : "Erreur lors de la génération")
      }
    },
    validators: {
      onSubmit: createGenerationInputSchema
    }
  })

  const handleUploadStart = React.useCallback(() => {
    toast.info("Upload de l'image en cours...")
  }, [])

  const handleUploadSuccess = React.useCallback((url: string) => {
    form.setFieldValue('images', [{ imageUrl: url, role: "source" as const }])
    toast.success("Image uploadée avec succès !")
  }, [form])

  const handleUploadError = React.useCallback((message: string) => {
    toast.error(message || "Échec de l'upload de l'image")
    form.setFieldValue('images', [])
    setOptimalAspectRatio(null)
  }, [form])

  const handleImageDimensionsDetected = React.useCallback((dimensions: { width: number; height: number }) => {
    const optimal = findOptimalAspectRatio(dimensions.width, dimensions.height)
    setOptimalAspectRatio(optimal)
    form.setFieldValue('aspectRatio', optimal)
  }, [form])

  const handleReset = () => {
    setGeneratedImage(null)
    resetPolling()
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full bg-background overflow-hidden">
      {/* Left Panel - Form */}
      <div
        className="w-full lg:w-[500px] xl:w-[600px] flex flex-col border-r border-border p-4 sm:p-6 overflow-y-auto scrollbar-hide bg-muted/30"
      >
        <Card className="mb-8 border-0 bg-transparent shadow-none">
          <CardHeader className="p-0">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Nouvelle Génération
            </CardTitle>
            <CardDescription>
              Configurez votre projet et laissez l'IA faire le reste.
            </CardDescription>
          </CardHeader>
        </Card>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="flex flex-col gap-8 flex-1"
        >
          {/* Type Selection with Project Selector */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Label className="text-sm font-medium">Type de generation</Label>
              <form.Field name="projectId">
                {(field) => (
                  <ProjectCombobox
                    projects={projects ?? []}
                    value={field.state.value ?? ''}
                    onChange={(val) => field.handleChange(val)}
                  />
                )}
              </form.Field>
            </div>
            <form.Field name="type">
              {(field) => (
                <GenerationTypeSelector
                  value={field.state.value}
                  onChange={field.handleChange}
                  hideLabel
                />
              )}
            </form.Field>
          </div>

          {/* Image Upload */}
          <form.Field name="images">
            {(field) => {
              const previewUrl = field.state.value[0]?.imageUrl ?? null
              return (
                <ImageUploader
                  previewUrl={previewUrl}
                  onPreviewChange={(preview) => {
                    if (!preview) {
                      setOptimalAspectRatio(null)
                    }
                  }}
                  onUploadStart={handleUploadStart}
                  onUploadSuccess={handleUploadSuccess}
                  onUploadError={handleUploadError}
                  onImageDimensionsDetected={handleImageDimensionsDetected}
                />
              )
            }}
          </form.Field>

          <form.Subscribe
            selector={(state) => ({
              modelId: state.values.modelId,
              resolution: state.values.resolution,
            })}
          >
            {({ modelId, resolution }) => {
              const safeModelId = modelId ?? getDefaultModelId()
              return (
                <>
                  <form.Field name="modelId">
                    {(field) => (
                      <ModelSelector
                        value={field.state.value ?? getDefaultModelId()}
                        onChange={field.handleChange}
                        currentResolution={resolution}
                        onResolutionChange={(res) => form.setFieldValue("resolution", res)}
                      />
                    )}
                  </form.Field>

                  <form.Field name="resolution">
                    {(field) => (
                      <ResolutionSelector
                        value={field.state.value}
                        onChange={field.handleChange}
                        currentModelId={safeModelId}
                      />
                    )}
                  </form.Field>
                </>
              )
            }}
          </form.Subscribe>

          {/* Aspect Ratio */}
          <form.Field name="aspectRatio">
            {(field) => (
              <AspectRatioSelector
                value={field.state.value}
                onChange={field.handleChange}
                optimalRatio={optimalAspectRatio}
              />
            )}
          </form.Field>

          {/* Prompt */}
          <form.Subscribe
            selector={(state) => state.values.modelId}
          >
            {(modelId) => (
              <form.Field name="prompt">
                {(field) => (
                  <>
                    <PromptInput
                      value={field.state.value ?? ''}
                      onChange={(val) => field.handleChange(val || undefined)}
                      modelId={modelId ?? getDefaultModelId()}
                    />
                    {field.state.meta.errors[0] && (
                      <p className="text-sm text-red-500 mt-1">
                        {String(field.state.meta.errors[0])}
                      </p>
                    )}
                  </>
                )}
              </form.Field>
            )}
          </form.Subscribe>

          <div className="mt-auto pt-6">
            <form.Subscribe
              selector={(state) => ({
                canSubmit: state.canSubmit,
                resolution: state.values.resolution,
                modelId: state.values.modelId,
                prompt: state.values.prompt,
                hasImage: state.values.images.length > 0 && !!state.values.images[0]?.imageUrl
              })}
            >
              {({ canSubmit, resolution, modelId, prompt, hasImage }) => {
                const safeModelId = modelId ?? getDefaultModelId()
                const cost = calculateGenerationCredits(safeModelId, resolution, prompt?.length ?? 0)
                return (
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={!canSubmit || isPolling || !hasImage}
                  >
                    {isPolling ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Génération en cours...
                      </>
                    ) : (
                      <>
                        <Wand2 className="mr-2 h-5 w-5" />
                        Générer le rendu
                        <span className="ml-auto flex items-center gap-1 text-sm opacity-90">
                          <Sparkles className="h-4 w-4" />
                          {cost} {cost === 1 ? 'crédit' : 'crédits'}
                        </span>
                      </>
                    )}
                  </Button>
                )
              }}
            </form.Subscribe>
          </div>
        </form>
      </div>

      {/* Right Panel - Preview & Result */}
      <form.Subscribe
        selector={(state) => ({
          aspectRatio: state.values.aspectRatio,
          previewImage: state.values.images[0]?.imageUrl ?? null
        })}
      >
        {({ aspectRatio, previewImage }) => (
          <PreviewPanel
            previewImage={previewImage}
            generatedImage={generatedImage}
            isGenerating={isPolling}
            onReset={handleReset}
            aspectRatio={aspectRatio}
          />
        )}
      </form.Subscribe>
    </div>
  )
}

// Project Combobox Component
interface ProjectComboboxProps {
  projects: { id: string; name: string }[]
  value: string
  onChange: (value: string) => void
}

function ProjectCombobox({ projects, value, onChange }: ProjectComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const selectedProject = projects.find((p) => p.id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 text-sm transition-colors hover:text-foreground",
            value ? "text-foreground" : "text-muted-foreground"
          )}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span className="underline underline-offset-4 decoration-dashed">
            {selectedProject?.name ?? "Sans projet"}
          </span>
          <ChevronsUpDown className="h-3 w-3 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0" align="end">
        <Command>
          <CommandInput placeholder="Rechercher un projet..." />
          <CommandList>
            <CommandEmpty>Aucun projet trouve.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value=""
                onSelect={() => {
                  onChange("")
                  setOpen(false)
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    !value ? "opacity-100" : "opacity-0"
                  )}
                />
                <span className="text-muted-foreground">Sans projet</span>
              </CommandItem>
              {projects.map((project) => (
                <CommandItem
                  key={project.id}
                  value={project.name}
                  onSelect={() => {
                    onChange(project.id)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === project.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {project.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
