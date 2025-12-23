import { createFileRoute } from "@tanstack/react-router";
import { Navbar, DemoGenerator, Features, Pricing, Footer, Hero } from "@/features/landing";

export const Route = createFileRoute("/")({
	component: LandingPage,
});

function LandingPage() {
	return (
		<div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
			<Navbar />
			<Hero />
			<Features />
			<div id="demo-generator">
				<DemoGenerator />
			</div>
			<Pricing />
			<Footer />
		</div>
	);
}
