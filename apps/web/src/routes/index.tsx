import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/landing/hero";
import { Navbar } from "@/components/landing/navbar";
import { DemoGenerator } from "@/components/landing/demo-generator";
import { Features } from "@/components/landing/features";
import { Pricing } from "@/components/landing/pricing";
import { Footer } from "@/components/landing/footer";

export const Route = createFileRoute("/")({
	component: LandingPage,
});

function LandingPage() {
	return (
		<div className="min-h-screen bg-[#0C0C0C] text-white font-sans selection:bg-indigo-500/30">
			<Navbar />

			<Hero />
			<Features />
			<DemoGenerator />
			<Pricing />
			<Footer />
		</div>
	);
}
