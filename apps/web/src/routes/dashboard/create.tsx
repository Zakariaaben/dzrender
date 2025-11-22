import * as React from "react"
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { Button } from "@/components/ui/button"
import { Wand2, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { GenerationTypeSelector, type GenerationType } from "@/components/generation/generation-type-selector"
import { AspectRatioSelector, type AspectRatio } from "@/components/generation/aspect-ratio-selector"
import { ImageUploader } from "@/components/generation/image-uploader"
import { PromptInput } from "@/components/generation/prompt-input"
import { PreviewPanel } from "@/components/generation/preview-panel"

export const Route = createFileRoute('/dashboard/create')({
  component: RouteComponent,
})

function RouteComponent() {
  const [previewImage, setPreviewImage] = React.useState<string | null>(null)
  const [generatedImage, setGeneratedImage] = React.useState<string | null>(null)
  const [isGenerating, setIsGenerating] = React.useState(false)

  const form = useForm({
    defaultValues: {
      type: 'plan_floor' as GenerationType,
      aspectRatio: '16:9' as AspectRatio,
      prompt: '',
      image: null as File | null,
    },
    onSubmit: async ({ value }) => {
      if (!value.image) {
        toast.error("Veuillez uploader une image de base.")
        return
      }

      setIsGenerating(true)
      setGeneratedImage(null)

      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 3500))

      setGeneratedImage("https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop")
      setIsGenerating(false)
      toast.success("Génération terminée avec succès !")
    },
  })

  const handleImageUpload = (file: File) => {
    form.setFieldValue('image', file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleReset = () => {
    setGeneratedImage(null)
    setIsGenerating(false)
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full bg-background overflow-hidden">
      {/* Left Panel - Form */}
      <div className="w-full lg:w-[500px] xl:w-[600px] flex flex-col border-r border-border bg-card/30 backdrop-blur-sm p-6 overflow-y-auto scrollbar-hide">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Nouvelle Génération
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Configurez votre projet et laissez l'IA faire le reste.
          </p>
        </div>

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
          <form.Field name="image">
            {(field) => (
              <ImageUploader
                previewUrl={previewImage}
                onImageChange={handleImageUpload}
                error={field.state.meta.errors[0]}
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
          <form.Field name="prompt">
            {(field) => (
              <PromptInput
                value={field.state.value}
                onChange={field.handleChange}
              />
            )}
          </form.Field>

          <div className="mt-auto pt-6">
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
              children={([canSubmit, isSubmitting]) => (
                <Button
                  type="submit"
                  className="w-full h-12 text-base shadow-lg shadow-primary/20"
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
                    </>
                  )}
                </Button>
              )}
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
