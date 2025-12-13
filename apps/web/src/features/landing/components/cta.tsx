import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function CTA() {
    const navigate = useNavigate();

    return (
        <section className="py-24 relative overflow-hidden">
            <div className="absolute inset-0 -z-10 bg-primary/5 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-size-[14px_24px]"></div>
            <div className="container mx-auto px-4 text-center">
                <div className="mx-auto max-w-3xl space-y-8">
                    <h2 className="text-4xl font-medium tracking-tight sm:text-5xl">
                        Ready to transform your workflow?
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Join thousands of architects and designers who are saving hours on rendering time.
                        Start creating today.
                    </p>
                    <div className="flex justify-center pt-4">
                        <Button
                            onClick={() => navigate({ to: "/dashboard" })}
                            className="h-12 px-8 rounded-full text-base shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                            size="lg"
                        >
                            Get Started for Free
                            <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
