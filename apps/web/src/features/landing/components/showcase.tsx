import { ComparisonSlider } from "./comparison-slider";

export function Showcase() {
    return (
        <section id="showcase" className="py-24 sm:py-32 bg-secondary/5 border-y border-border/50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16 space-y-4">
                    <h2 className="text-3xl font-medium tracking-tight sm:text-5xl">Du Croquis à la Réalité</h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Glissez le curseur pour voir comment DzRender transforme les plans 2D en environnements 3D détaillés.
                    </p>
                </div>

                <div className="relative mx-auto max-w-5xl rounded-lg border border-border bg-background p-2 shadow-2xl">
                    <ComparisonSlider
                        beforeImage="https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=2831&auto=format&fit=crop"
                        afterImage="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop"
                        beforeLabel="Plan 2D"
                        afterLabel="Rendu IA"
                        aspectRatio="16/9"
                    />
                </div>
            </div>
        </section>
    );
}
