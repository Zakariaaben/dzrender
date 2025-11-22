import React from 'react';
import { Hexagon, Twitter, Instagram, Linkedin } from 'lucide-react';

export const Footer: React.FC = () => {
    return (
        <footer className="border-t border-white/10 bg-black pt-20 pb-10 px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
                <div className="col-span-1 md:col-span-1">
                    <div className="flex items-center space-x-2 mb-6">
                        <Hexagon className="w-6 h-6 text-white fill-white/20" />
                        <span className="text-lg font-bold text-white">Archivision</span>
                    </div>
                    <p className="text-neutral-500 text-sm leading-relaxed">
                        Donner à la prochaine génération d'architectes l'intelligence et la vitesse.
                    </p>
                </div>

                <div>
                    <h4 className="text-white font-medium mb-6">Produit</h4>
                    <ul className="space-y-4 text-sm text-neutral-400">
                        <li><a href="#" className="hover:text-white transition-colors">Fonctionnalités</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">Intégrations</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">Tarifs</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">Journal des modifications</a></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-medium mb-6">Entreprise</h4>
                    <ul className="space-y-4 text-sm text-neutral-400">
                        <li><a href="#" className="hover:text-white transition-colors">À propos</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">Carrières</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                        <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-medium mb-6">Connecter</h4>
                    <div className="flex space-x-4">
                        <a href="#" className="text-neutral-400 hover:text-white transition-colors"><Twitter size={20} /></a>
                        <a href="#" className="text-neutral-400 hover:text-white transition-colors"><Instagram size={20} /></a>
                        <a href="#" className="text-neutral-400 hover:text-white transition-colors"><Linkedin size={20} /></a>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-neutral-600 text-xs">© 2024 Archivision Inc. Tous droits réservés.</p>
                <div className="flex gap-6 text-xs text-neutral-600">
                    <a href="#" className="hover:text-neutral-400">Politique de confidentialité</a>
                    <a href="#" className="hover:text-neutral-400">Conditions d'utilisation</a>
                </div>
            </div>
        </footer>
    );
};
