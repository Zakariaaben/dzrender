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
  GeneratingView,
  GenerationResultView,
} from "@/features/generation"
import { useTRPC } from "@/utils/trpc"
import { useQuery } from "@tanstack/react-query"
import { useCreateGeneration } from "@/hooks/use-create-generation"
import { useGenerationStatus } from "@/hooks/use-generation-status"
import { useRegenerate } from "@/hooks/use-regenerate"
import { useRegenerationTimer } from "@/hooks/use-regeneration-timer"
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
import { 
  calculateGenerationCredits, 
  getDefaultModelId, 
  findOptimalAspectRatio, 
  getRemainingRegenerations,
  type AspectRatioId,
  type AIModelId,
} from "@dzrender/config/client"
import { createGenerationInputSchema } from "@dzrender/schemas"
import { z } from "zod"

export const Route = createFileRoute('/dashboard/_navbar/create')({
  component: RouteComponent,
})

type ViewState = "form" | "generating" | "result"

interface ResultImage {
  id: string
  imageUrl: string
  isRegeneration: boolean
  createdAt: Date
}

interface CompletedGeneration {
  originalId: string
  sourceImage: string
  modelId: AIModelId
  completedAt: Date
  prompt?: string
  results: ResultImage[]
}

function RouteComponent() {
  const [viewState, setViewState] = React.useState<ViewState>("form")
  const [completedGeneration, setCompletedGeneration] = React.useState<CompletedGeneration | null>(null)
  const [optimalAspectRatio, setOptimalAspectRatio] = React.useState<AspectRatioId | null>(null)
  const [currentSourceImage, setCurrentSourceImage] = React.useState<string | null>(null)
  const [pendingRegenerationId, setPendingRegenerationId] = React.useState<string | null>(null)
  const [lastUsedPrompt, setLastUsedPrompt] = React.useState<string | undefined>(undefined)

  const trpc = useTRPC()
  const createGenerationMutation = useCreateGeneration()
  const { data: projects } = useQuery(trpc.projects.getAll.queryOptions())

  const regenerateMutation = useRegenerate({
    onSuccess: (data) => {
      toast.success("Régénération lancée !")
      setPendingRegenerationId(data.generationId)
      startPolling(data.generationId)
      setViewState("generating")
    },
    onError: (error) => {
      toast.error(error.message || "Erreur lors de la régénération")
    },
  })

  const regenerationCount = completedGeneration?.results.filter(r => r.isRegeneration).length ?? 0

  const regenerationTimer = useRegenerationTimer({
    modelId: completedGeneration?.modelId ?? getDefaultModelId(),
    completedAt: completedGeneration?.completedAt ?? null,
    regenerationCount,
    enabled: viewState === "result" && !!completedGeneration,
  })

  const remainingRegenerations = React.useMemo(() => {
    if (!completedGeneration) return 0
    return getRemainingRegenerations(completedGeneration.modelId, regenerationCount)
  }, [completedGeneration, regenerationCount])

  const {
    startPolling,
    reset: resetPolling,
    isPolling,
  } = useGenerationStatus({
    onComplete: ({ generationId, resultImageUrl }) => {
      const formValues = form.state.values
      const sourceImage = formValues.images[0]?.imageUrl || currentSourceImage

      if (!resultImageUrl) {
        toast.error("Erreur: pas d'image résultat")
        setViewState("form")
        return
      }

      if (pendingRegenerationId && completedGeneration) {
        setCompletedGeneration(prev => {
          if (!prev) return prev
          return {
            ...prev,
            results: [
              ...prev.results,
              {
                id: generationId,
                imageUrl: resultImageUrl,
                isRegeneration: true,
                createdAt: new Date(),
              },
            ],
          }
        })
        setPendingRegenerationId(null)
        setViewState("result")
        toast.success("Régénération terminée !")
      } else if (sourceImage) {
        setCompletedGeneration({
          originalId: generationId,
          sourceImage,
          modelId: formValues.modelId ?? getDefaultModelId(),
          completedAt: new Date(),
          prompt: formValues.prompt,
          results: [
            {
              id: generationId,
              imageUrl: resultImageUrl,
              isRegeneration: false,
              createdAt: new Date(),
            },
          ],
        })
        setViewState("result")
        toast.success("Génération terminée !")
      }
    },
    onFailed: () => {
      toast.error("La génération a échoué. Vos crédits ont été remboursés.")
      setPendingRegenerationId(null)
      setViewState(completedGeneration ? "result" : "form")
    },
    onTimeout: () => {
      toast.error("La génération a pris trop de temps. Veuillez vérifier vos générations.")
      setPendingRegenerationId(null)
      setViewState(completedGeneration ? "result" : "form")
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
      if (!value.images.length || !value.images[0]?.imageUrl) {
        toast.error("Veuillez uploader une image source")
        return
      }

      setCurrentSourceImage(value.images[0].imageUrl)
      setViewState("generating")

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
        startPolling(result.generationId)

      } catch (error) {
        console.error("Generation error:", error)
        toast.error(error instanceof Error ? error.message : "Erreur lors de la génération")
        setViewState("form")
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

  const handleNewGeneration = React.useCallback(() => {
    setViewState("form")
    setCompletedGeneration(null)
    setCurrentSourceImage(null)
    setPendingRegenerationId(null)
    setLastUsedPrompt(undefined)
    resetPolling()
    form.reset()
  }, [form, resetPolling])

  const handleRegenerate = React.useCallback((prompt?: string) => {
    if (!completedGeneration) return

    setLastUsedPrompt(prompt)
    regenerateMutation.mutate({
      generationId: completedGeneration.originalId,
      prompt,
    })
  }, [completedGeneration, regenerateMutation])

  if (viewState === "generating" && currentSourceImage) {
    return (
      <div className="h-[calc(100vh-4rem)] w-full">
        <GeneratingView 
          sourceImage={currentSourceImage}
          estimatedSeconds={45}
        />
      </div>
    )
  }

  if (viewState === "result" && completedGeneration) {
    return (
      <div className="h-[calc(100vh-4rem)] w-full">
        <GenerationResultView
          sourceImage={completedGeneration.sourceImage}
          results={completedGeneration.results}
          onNewGeneration={handleNewGeneration}
          onRegenerate={regenerationTimer.canRegenerate ? handleRegenerate : undefined}
          canRegenerate={regenerationTimer.canRegenerate}
          remainingTime={regenerationTimer.formattedTime}
          remainingRegenerations={remainingRegenerations}
          originalPrompt={lastUsedPrompt ?? completedGeneration.prompt}
        />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full bg-background overflow-hidden">
      <div className="w-full lg:w-[500px] xl:w-[600px] flex flex-col border-r border-border p-4 sm:p-6 overflow-y-auto scrollbar-hide bg-muted/30">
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

          <form.Field name="aspectRatio">
            {(field) => (
              <AspectRatioSelector
                value={field.state.value}
                onChange={field.handleChange}
                optimalRatio={optimalAspectRatio}
              />
            )}
          </form.Field>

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

      <form.Subscribe
        selector={(state) => ({
          previewImage: state.values.images[0]?.imageUrl ?? null
        })}
      >
        {({ previewImage }) => (
          <div className="flex-1 hidden lg:flex items-center justify-center bg-muted/30">
            {previewImage ? (
              <div className="relative max-w-2xl max-h-[70vh] p-8">
                <img
                  src={previewImage}
                  alt="Aperçu de l'image source"
                  className="w-full h-full object-contain rounded-lg shadow-lg opacity-50"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-background/90 backdrop-blur-sm rounded-lg px-6 py-3 shadow-lg border">
                    <p className="text-sm font-medium text-muted-foreground">
                      Prêt à générer
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4 p-8">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted">
                  <Sparkles className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-medium text-muted-foreground">
                    Aucune image
                  </p>
                  <p className="text-sm text-muted-foreground/70 max-w-xs">
                    Importez une image source pour voir l'aperçu et générer votre rendu
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </form.Subscribe>
    </div>
  )
}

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
