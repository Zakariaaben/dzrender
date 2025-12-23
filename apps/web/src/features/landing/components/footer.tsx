import type { FC } from 'react';
import { Twitter, Instagram, Linkedin } from 'lucide-react';
import { toast } from 'sonner';

export const Footer: FC = () => {
    const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
        e.preventDefault();
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleComingSoon = (e: React.MouseEvent<HTMLAnchorElement>, featureName: string) => {
        e.preventDefault();
        toast.info(`${featureName} - Coming Soon!`);
    };

    return (
        <footer className="border-t bg-background pt-20 pb-10 px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
                <div className="col-span-1 md:col-span-1">
                    <div className="flex items-center space-x-2 mb-6">
                        <span className="text-lg font-bold text-foreground">DzRender</span>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                        Donner à la prochaine génération d'architectes l'intelligence et la vitesse.
                    </p>
                </div>

                <div>
                    <h4 className="text-foreground font-medium mb-6">Produit</h4>
                    <ul className="space-y-4 text-sm text-muted-foreground">
                        <li><a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="hover:text-foreground transition-colors">Fonctionnalités</a></li>
                        <li><a href="#" onClick={(e) => handleComingSoon(e, 'Intégrations')} className="hover:text-foreground transition-colors">Intégrations</a></li>
                        <li><a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')} className="hover:text-foreground transition-colors">Tarifs</a></li>
                        <li><a href="#" onClick={(e) => handleComingSoon(e, 'Journal des modifications')} className="hover:text-foreground transition-colors">Journal des modifications</a></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-foreground font-medium mb-6">Entreprise</h4>
                    <ul className="space-y-4 text-sm text-muted-foreground">
                        <li><a href="#" onClick={(e) => handleComingSoon(e, 'À propos')} className="hover:text-foreground transition-colors">À propos</a></li>
                        <li><a href="#" onClick={(e) => handleComingSoon(e, 'Carrières')} className="hover:text-foreground transition-colors">Carrières</a></li>
                        <li><a href="#" onClick={(e) => handleComingSoon(e, 'Blog')} className="hover:text-foreground transition-colors">Blog</a></li>
                        <li><a href="#" onClick={(e) => handleComingSoon(e, 'Contact')} className="hover:text-foreground transition-colors">Contact</a></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-foreground font-medium mb-6">Connecter</h4>
                    <div className="flex space-x-4">
                        <a href="https://twitter.com/dzrender" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors"><Twitter size={20} /></a>
                        <a href="https://instagram.com/dzrender" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors"><Instagram size={20} /></a>
                        <a href="https://linkedin.com/company/dzrender" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground transition-colors"><Linkedin size={20} /></a>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-muted-foreground text-xs">© 2025 DzRender Inc. Tous droits réservés.</p>
                <div className="flex gap-6 text-xs text-muted-foreground">
                    <a href="#" onClick={(e) => handleComingSoon(e, 'Politique de confidentialité')} className="hover:text-foreground transition-colors">Politique de confidentialité</a>
                    <a href="#" onClick={(e) => handleComingSoon(e, 'Conditions d\'utilisation')} className="hover:text-foreground transition-colors">Conditions d'utilisation</a>
                </div>
            </div>
        </footer>
    );
};
