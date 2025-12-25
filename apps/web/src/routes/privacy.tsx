import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy")({
	component: PrivacyPage,
});

function PrivacyPage() {
	return (
		<div className="min-h-screen bg-background">
			<div className="container mx-auto px-6 py-12 max-w-4xl">
				<Link to="/">
					<Button variant="ghost" size="sm" className="mb-8 gap-2">
						<ArrowLeft className="h-4 w-4" />
						Retour
					</Button>
				</Link>

				<h1 className="text-4xl font-bold mb-8">Politique de confidentialité</h1>
				<p className="text-muted-foreground mb-8">
					Dernière mise à jour : Décembre 2025
				</p>

				<div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
					<section>
						<h2 className="text-2xl font-semibold mb-4">1. Données collectées</h2>
						<p className="text-muted-foreground mb-4">
							Nous collectons les données suivantes lors de votre utilisation de DzRender :
						</p>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>
								<strong>Informations de compte :</strong> email, nom (via Google)
							</li>
							<li>
								<strong>Données d'utilisation :</strong> projets créés, images
								générées, historique des générations
							</li>
							<li>
								<strong>Paiements :</strong> traités par Chargily Pay. Nous ne
								stockons pas vos données bancaires.
							</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">
							2. Utilisation des données
						</h2>
						<p className="text-muted-foreground mb-4">Vos données sont utilisées pour :</p>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>Fournir et améliorer le service</li>
							<li>Gérer votre compte et vos crédits</li>
							<li>Vous contacter en cas de besoin (support, mises à jour importantes)</li>
							<li>Générer des statistiques anonymisées d'utilisation</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">3. Partage des données</h2>
						<p className="text-muted-foreground mb-4">
							Nous ne vendons pas vos données. Elles peuvent être partagées avec :
						</p>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>
								<strong>Chargily Pay :</strong> pour le traitement des paiements
							</li>
							<li>
								<strong>Services d'hébergement :</strong> pour stocker vos images
								générées
							</li>
							<li>
								<strong>Fournisseurs d'IA :</strong> pour générer vos images (vos
								prompts sont envoyés de manière anonyme)
							</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">4. Cookies</h2>
						<p className="text-muted-foreground">
							Nous utilisons uniquement des cookies essentiels pour maintenir votre
							session de connexion. Aucun cookie publicitaire ou de tracking n'est
							utilisé.
						</p>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">5. Sécurité</h2>
						<p className="text-muted-foreground">
							Vos données sont protégées par chiffrement en transit (HTTPS) et au
							repos. Les mots de passe sont hashés. L'authentification est gérée via
							Google OAuth.
						</p>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">6. Vos droits</h2>
						<p className="text-muted-foreground mb-4">Vous pouvez à tout moment :</p>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>Accéder à vos données personnelles</li>
							<li>Demander la correction de vos données</li>
							<li>Demander la suppression de votre compte et données</li>
							<li>Exporter vos données</li>
						</ul>
						<p className="text-muted-foreground mt-4">
							Pour exercer ces droits, contactez-nous à{" "}
							<a
								href="mailto:contact@dzrender.com"
								className="text-primary hover:underline"
							>
								contact@dzrender.com
							</a>
						</p>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">7. Contact</h2>
						<p className="text-muted-foreground">
							Pour toute question concernant cette politique de confidentialité,
							contactez-nous à{" "}
							<a
								href="mailto:contact@dzrender.com"
								className="text-primary hover:underline"
							>
								contact@dzrender.com
							</a>
						</p>
					</section>
				</div>
			</div>
		</div>
	);
}
