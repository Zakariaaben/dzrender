import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export const Route = createFileRoute("/about")({
	component: AboutPage,
});

function AboutPage() {
	return (
		<div className="min-h-screen bg-background">
			<Link to="/">
				<Button variant="ghost" size="sm" className="m-6 gap-2">
					<ArrowLeft className="h-4 w-4" />
					Retour
				</Button>
			</Link>

			<section className="border-b bg-muted/30 py-20 px-6">
				<div className="max-w-4xl mx-auto text-center">
					<div className="flex justify-center mb-8">
						<Logo width={300} height={80} className="min-w-95 min-h-auto" />
					</div>
					<h1 className="text-4xl md:text-5xl font-bold mb-6">
						Révolutionner l'architecture avec l'IA
					</h1>
					<p className="text-xl text-muted-foreground">
						DzRender rend les outils de rendu professionnel accessibles à tous
						les architectes et designers.
					</p>
				</div>
			</section>

			<section className="py-20 px-6">
				<div className="max-w-4xl mx-auto">
					<h2 className="text-3xl font-bold mb-6">Notre Histoire</h2>
					<div className="space-y-4 text-muted-foreground">
						<p>
							DzRender est né d'une observation simple : les architectes et
							designers passent trop de temps sur le rendu et pas assez sur la
							création. Les outils traditionnels de rendu 3D nécessitent du
							matériel coûteux et des heures d'attente.
						</p>
						<p>
							En combinant l'intelligence artificielle avec une compréhension
							des besoins des professionnels algériens, nous avons créé une
							solution qui génère des rendus de qualité professionnelle en
							quelques secondes.
						</p>
					</div>
				</div>
			</section>

			<section className="py-20 px-6 bg-muted/30">
				<div className="max-w-4xl mx-auto">
					<h2 className="text-3xl font-bold mb-12 text-center">
						Notre Mission
					</h2>
					<div className="grid md:grid-cols-3 gap-8">
						<div>
							<h3 className="text-xl font-semibold mb-3">Accessibilité</h3>
							<p className="text-muted-foreground">
								Rendre les outils de rendu professionnel accessibles à tous,
								sans matériel coûteux.
							</p>
						</div>
						<div>
							<h3 className="text-xl font-semibold mb-3">Rapidité</h3>
							<p className="text-muted-foreground">
								Générer des rendus de qualité en secondes, pas en heures.
							</p>
						</div>
						<div>
							<h3 className="text-xl font-semibold mb-3">Innovation</h3>
							<p className="text-muted-foreground">
								Exploiter l'IA pour repousser les limites du possible en
								architecture.
							</p>
						</div>
					</div>
				</div>
			</section>

			<section className="py-20 px-6">
				<div className="max-w-2xl mx-auto text-center">
					<h2 className="text-3xl font-bold mb-6">
						Prêt à transformer votre workflow ?
					</h2>
					<Link to="/login">
						<Button size="lg">Commencer maintenant</Button>
					</Link>
				</div>
			</section>
		</div>
	);
}
