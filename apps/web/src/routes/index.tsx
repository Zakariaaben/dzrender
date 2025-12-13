import { createFileRoute } from "@tanstack/react-router";
import { Hero, Navbar, DemoGenerator, Features, Pricing, Footer } from "@/features/landing";

export const Route = createFileRoute("/")({
	component: LandingPage,
});

function LandingPage() {
	return (
		<div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 dark">
			<Navbar />

			<Hero />
			<Features />
			<DemoGenerator />
			<Pricing />
			<Footer />
		</div>
	);
}
