import type { FC } from "react";
import { Link } from "@tanstack/react-router";
import { Twitter, Instagram, Linkedin, Facebook } from "lucide-react";
import { useTheme } from "next-themes";

export const Footer: FC = () => {
	const scrollToSection = (
		e: React.MouseEvent<HTMLAnchorElement>,
		sectionId: string
	) => {
		e.preventDefault();
		const element = document.getElementById(sectionId);
		if (element) {
			element.scrollIntoView({ behavior: "smooth", block: "start" });
		}
	};
	const { theme } = useTheme();

	return (
		<footer className="border-t bg-background pt-20 pb-10 px-6">
			<div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
				<div className="col-span-1 md:col-span-1">
					<div className="flex items-center mb-6">
						<img src={theme === "dark" ? "/logo-text.svg" : "/logo-text-black.svg"} alt="DzRender" className="h-8 w-auto" />
					</div>
					<p className="text-muted-foreground text-sm leading-relaxed">
						Donner à la prochaine génération d'architectes l'intelligence et la
						vitesse.
					</p>
				</div>

				<div>
					<h4 className="text-foreground font-medium mb-6">Produit</h4>
					<ul className="space-y-4 text-sm text-muted-foreground">
						<li>
							<a
								href="#pricing"
								onClick={(e) => scrollToSection(e, "pricing")}
								className="hover:text-foreground transition-colors"
							>
								Tarifs
							</a>
						</li>
					</ul>
				</div>

				<div>
					<h4 className="text-foreground font-medium mb-6">Entreprise</h4>
					<ul className="space-y-4 text-sm text-muted-foreground">
						<li>
							<Link
								to="/about"
								className="hover:text-foreground transition-colors"
							>
								À propos
							</Link>
						</li>
						<li>
							<Link
								to="/contact"
								className="hover:text-foreground transition-colors"
							>
								Contact
							</Link>
						</li>
					</ul>
				</div>

				<div>
					<h4 className="text-foreground font-medium mb-6">Connecter</h4>
					<div className="flex space-x-4">
						<a
							href="https://facebook.com/dzrender"
							target="_blank"
							rel="noopener noreferrer"
							className="text-muted-foreground hover:text-foreground transition-colors"
						>
							<Facebook size={20} />
						</a>
						<a
							href="https://instagram.com/dz.render"
							target="_blank"
							rel="noopener noreferrer"
							className="text-muted-foreground hover:text-foreground transition-colors"
						>
							<Instagram size={20} />
						</a>
						<a
							href="https://linkedin.com/company/dzrender"
							target="_blank"
							rel="noopener noreferrer"
							className="text-muted-foreground hover:text-foreground transition-colors"
						>
							<Linkedin size={20} />
						</a>
					</div>
				</div>
			</div>

			<div className="max-w-7xl mx-auto pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
				<p className="text-muted-foreground text-xs">
					© 2025 DzRender Inc. Tous droits réservés.
				</p>
				<div className="flex gap-6 text-xs text-muted-foreground">
					<Link
						to="/privacy"
						className="hover:text-foreground transition-colors"
					>
						Politique de confidentialité
					</Link>
					<Link to="/terms" className="hover:text-foreground transition-colors">
						Conditions d'utilisation
					</Link>
				</div>
			</div>
		</footer>
	);
};
