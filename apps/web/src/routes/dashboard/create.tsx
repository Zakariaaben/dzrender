import * as React from "react"
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Wand2, Loader2, Sparkles, FolderOpen } from "lucide-react"
import { toast } from "sonner"
import {
  GenerationTypeSelector,
  AspectRatioSelector,
  ResolutionSelector,
  ImageUploader,
  PromptInput,
  PreviewPanel
} from "@/features/generation"
import { useTRPC } from "@/utils/trpc"
import { useMutation, useQuery } from "@tanstack/react-query"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  GENERATION_TYPES,
  RESOLUTIONS,
  ASPECT_RATIOS,
  calculateGenerationCost,
  type GenerationType,
  type Resolution,
  type AspectRatio
} from "@dzrender/api/constants/generations"
import z from "zod"

export const Route = createFileRoute('/dashboard/create')({
  component: RouteComponent,
})

function RouteComponent() {
  const [previewImage, setPreviewImage] = React.useState<string | null>(null)
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null)
  const [isGenerating, setIsGenerating] = React.useState(false)
  const trpc = useTRPC()
  const createGenerationMutation = useMutation(trpc.generations.create.mutationOptions())
  const { data: projects } = useQuery(trpc.projects.getAll.queryOptions())

  const form = useForm({
    defaultValues: {
      type: GENERATION_TYPES.PLAN_2D_TO_3D as GenerationType,
      resolution: RESOLUTIONS["2K"] as Resolution,
      aspectRatio: ASPECT_RATIOS.LANDSCAPE as AspectRatio,
      prompt: '',
      sourceImageUrl: '' as string,
      projectId: '' as string, // Empty string means no project
    },
    onSubmit: async ({ value }) => {
      setIsGenerating(true)
      setGeneratedImage(null)

      try {
        // Create generation via TRPC with normalized structure
        toast.info("Création de la génération...")
        const result = await createGenerationMutation.mutateAsync({
          type: value.type,
          resolution: value.resolution,
          aspectRatio: value.aspectRatio,
          images: [
            {
              imageUrl: value.sourceImageUrl,
              role: "source" as const,
            }
          ],
          prompt: value.prompt || undefined,
          projectId: value.projectId || undefined, // Only send if a project is selected
          // presets: [], // TODO: Add presets support
        })

        toast.success(`Génération créée ! ${result.cost} crédits utilisés. Solde: ${result.remainingCredits}`)

        // TODO: Poll for generation status or redirect to generations list
        // For now, show a placeholder
        setGeneratedImage("https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop")

      } catch (error) {
        console.error("Generation error:", error)
        toast.error(error instanceof Error ? error.message : "Erreur lors de la génération")
      } finally {
        setIsGenerating(false)
      }

    },
    validators: {
      onSubmit: z.object({
        type: z.enum([
          GENERATION_TYPES.PLAN_2D_TO_3D,
          GENERATION_TYPES.FACADE_RENDER,
          GENERATION_TYPES.INTERIOR_ISO,
          GENERATION_TYPES.EXTERIOR_RENDER,
        ]),
        resolution: z.enum([
          RESOLUTIONS["2K"],
          RESOLUTIONS["4K"],
        ]),
        aspectRatio: z.enum([
          ASPECT_RATIOS.SQUARE,
          ASPECT_RATIOS.LANDSCAPE,
          ASPECT_RATIOS.PORTRAIT,
          ASPECT_RATIOS.STANDARD,
        ]),
        prompt: z.string(), // No max limit, cost scales with length
        sourceImageUrl: z.string().url("L'image source doit être fournie."),
      }),
    }

  })

  const handleUploadStart = React.useCallback(() => {
    toast.info("Upload de l'image en cours...")
  }, [])

  const handleUploadSuccess = React.useCallback((url: string) => {
    form.setFieldValue('sourceImageUrl', url)
    toast.success("Image uploadée avec succès !")
  }, [form])

  const handleUploadError = React.useCallback((message: string) => {
    toast.error(message || "Échec de l'upload de l'image")
    setPreviewImage(null)
    form.setFieldValue('sourceImageUrl', '')
  }, [form])

  const handlePreviewChange = React.useCallback((preview: string | null) => {
    setPreviewImage(preview)
  }, [])

  const handleReset = () => {
    setGeneratedImage(null)
    setIsGenerating(false)
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full bg-background overflow-hidden">
      {/* Left Panel - Form */}
      <div
        className="w-full lg:w-[500px] xl:w-[600px] flex flex-col border-r border-border p-6 overflow-y-auto scrollbar-hide bg-muted/30"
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
          {/* Type Selection */}
          <form.Field name="type">
            {(field) => (
              <GenerationTypeSelector
                value={field.state.value}
                onChange={field.handleChange}
              />
            )}
          </form.Field>

          {/* Image Upload */}
          <form.Field name="sourceImageUrl" >
            {(field) => (
              <ImageUploader
                previewUrl={previewImage}
                onPreviewChange={handlePreviewChange}
                onUploadStart={handleUploadStart}
                onUploadSuccess={handleUploadSuccess}
                onUploadError={handleUploadError}
                error={field.state.meta.errors[0]?.message}
              />
            )}
          </form.Field>

          {/* Resolution */}
          <form.Field name="resolution">
            {(field) => (
              <ResolutionSelector
                value={field.state.value}
                onChange={field.handleChange}
              />
            )}
          </form.Field>

          {/* Aspect Ratio */}
          <form.Field name="aspectRatio">
            {(field) => (
              <AspectRatioSelector
                value={field.state.value}
                onChange={field.handleChange}
              />
            )}
          </form.Field>

          {/* Prompt */}
          <form.Field name="prompt" >
            {(field) => (
              <>
              <PromptInput
                value={field.state.value}
                onChange={field.handleChange}
              />
              {
                field.state.meta.errors[0]?.message && (
                  <p className="text-sm text-red-500 mt-1">
                    {field.state.meta.errors[0]?.message}
                  </p>
                )
              }
              </>
            )}
          </form.Field>

          {/* Project Selection (Optional) */}
          <form.Field name="projectId">
            {(field) => (
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <FolderOpen className="h-4 w-4" />
                  Projet (optionnel)
                </Label>
                <Select
                  value={field.state.value || 'none'}
                  onValueChange={(value) => field.handleChange(value === 'none' ? '' : value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un projet" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">Sans projet</span>
                    </SelectItem>
                    {projects?.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Assignez cette génération à un projet pour pouvoir itérer dessus.
                </p>
              </div>
            )}
          </form.Field>

          <div className="mt-auto pt-6">
            <form.Subscribe
              selector={(state) => ({ canSubmit: state.canSubmit, resolution: state.values.resolution, prompt: state.values.prompt })}
              children={({ canSubmit, resolution, prompt }) => {
                const cost = calculateGenerationCost(resolution, prompt.length)
                return (
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={!canSubmit || isGenerating}
                  >
                    {isGenerating ? (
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
            />
          </div>
        </form>
      </div>

      {/* Right Panel - Preview & Result */}
      <form.Subscribe
        selector={(state) => state.values.aspectRatio}
        children={(aspectRatio) => (
          <PreviewPanel
            previewImage={previewImage}
            generatedImage={generatedImage}
            isGenerating={isGenerating}
            onReset={handleReset}
            aspectRatio={aspectRatio}
          />
        )}
      />
    </div>
  )
}
