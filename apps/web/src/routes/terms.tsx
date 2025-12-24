import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/terms")({
	component: TermsPage,
});

function TermsPage() {
	return (
		<div className="min-h-screen bg-background">
			<div className="container mx-auto px-6 py-12 max-w-4xl">
				<Link to="/">
					<Button variant="ghost" size="sm" className="mb-8 gap-2">
						<ArrowLeft className="h-4 w-4" />
						Retour
					</Button>
				</Link>

				<h1 className="text-4xl font-bold mb-8">Conditions générales d'utilisation</h1>
				<p className="text-muted-foreground mb-8">
					Dernière mise à jour : Décembre 2024
				</p>

				<div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
					<section>
						<h2 className="text-2xl font-semibold mb-4">1. Acceptation des conditions</h2>
						<p className="text-muted-foreground">
							En utilisant DzRender, vous acceptez les présentes conditions. Si vous
							n'acceptez pas ces conditions, veuillez ne pas utiliser le service.
						</p>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">2. Description du service</h2>
						<p className="text-muted-foreground">
							DzRender est une plateforme de génération d'images architecturales par
							intelligence artificielle. Le service fonctionne sur un système de
							crédits que vous achetez pour générer des images.
						</p>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">3. Compte utilisateur</h2>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>Vous êtes responsable de la sécurité de votre compte</li>
							<li>Un seul compte par personne est autorisé</li>
							<li>Vous devez fournir des informations exactes</li>
							<li>
								Nous nous réservons le droit de suspendre ou supprimer un compte
								en cas de violation des conditions
							</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">4. Crédits et paiements</h2>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>Les crédits sont achetés via Chargily Pay</li>
							<li>Les prix sont affichés en Dinars Algériens (DZD) TTC</li>
							<li>
								<strong>Les crédits achetés ne sont pas remboursables</strong>,
								sauf en cas de dysfonctionnement technique de notre part
							</li>
							<li>Les crédits n'expirent pas</li>
							<li>
								Les réductions étudiantes sont soumises à vérification et peuvent
								être révoquées en cas de fraude
							</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">5. Utilisation acceptable</h2>
						<p className="text-muted-foreground mb-4">Il est interdit de :</p>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>Générer du contenu illégal, offensant ou nuisible</li>
							<li>Usurper l'identité d'une autre personne</li>
							<li>Tenter de contourner les limites ou protections du système</li>
							<li>Revendre l'accès au service ou les crédits</li>
							<li>Utiliser le service à des fins de spam ou d'abus</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">6. Propriété intellectuelle</h2>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>
								<strong>Vos créations :</strong> Vous conservez tous les droits
								sur les images que vous générez. Vous pouvez les utiliser à des
								fins personnelles et commerciales.
							</li>
							<li>
								<strong>Notre service :</strong> DzRender, son logo, son code et
								son design sont notre propriété.
							</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">
							7. Limitation de responsabilité
						</h2>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>Le service est fourni "tel quel" sans garantie</li>
							<li>
								Nous ne garantissons pas la qualité ou l'exactitude des images
								générées
							</li>
							<li>
								Nous ne sommes pas responsables des pertes commerciales liées à
								l'utilisation du service
							</li>
							<li>
								Nous faisons de notre mieux pour maintenir le service disponible
								mais ne garantissons pas une disponibilité 100%
							</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">8. Résiliation</h2>
						<ul className="list-disc pl-6 space-y-2 text-muted-foreground">
							<li>
								Vous pouvez supprimer votre compte à tout moment via les
								paramètres
							</li>
							<li>
								Nous pouvons suspendre ou supprimer votre compte en cas de
								violation de ces conditions
							</li>
							<li>
								En cas de suppression, les crédits restants ne sont pas
								remboursables
							</li>
						</ul>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">
							9. Modifications des conditions
						</h2>
						<p className="text-muted-foreground">
							Nous pouvons modifier ces conditions à tout moment. Les modifications
							importantes seront communiquées par email. L'utilisation continue du
							service après modification vaut acceptation des nouvelles conditions.
						</p>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">10. Loi applicable</h2>
						<p className="text-muted-foreground">
							Ces conditions sont régies par le droit algérien. Tout litige sera
							soumis aux tribunaux compétents d'Algérie.
						</p>
					</section>

					<section>
						<h2 className="text-2xl font-semibold mb-4">11. Contact</h2>
						<p className="text-muted-foreground">
							Pour toute question concernant ces conditions, contactez-nous à{" "}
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
