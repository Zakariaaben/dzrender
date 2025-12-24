import { createFileRoute } from "@tanstack/react-router";
import { Navbar, Features, Pricing, Footer, Hero, Showcase, UseCases } from "@/features/landing";

export const Route = createFileRoute("/")({
	component: LandingPage,
});

function LandingPage() {
	return (
		<div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
			<Navbar />
			<Hero />
			<Showcase />
			<Features />
			<div id="use-cases">
				<UseCases />
			</div>
			<Pricing />
			<Footer />
		</div>
	);
}
