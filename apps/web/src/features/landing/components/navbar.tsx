import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Menu, X, Command } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import { Link } from "@tanstack/react-router";
import { ModeToggle } from "@/components/mode-toggle";
import { Route } from '@/routes/__root';

export const Navbar: FC = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { session, queryClient } = Route.useRouteContext();

    const handleGoogleSignIn = async () => {
        await authClient.signIn.social({
            provider: "google",
            callbackURL: "/dashboard/create"
        });
        queryClient.invalidateQueries({ queryKey: ['getUser'] });
    };

    const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
        e.preventDefault();
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setIsMobileMenuOpen(false);
    };

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <nav
                className={`fixed top-6 left-0 right-0 z-50 flex justify-center px-6 transition-all duration-500`}
            >
                <div className={`
            w-full max-w-5xl backdrop-blur-xl transition-all duration-500 border
            ${isScrolled
                        ? 'bg-card/80 border-border rounded-lg py-3 px-6 shadow-2xl'
                        : 'bg-transparent border-transparent py-4 px-0'}
        `}>
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-foreground rounded-md flex items-center justify-center">
                                <Command size={18} className="text-background" />
                            </div>
                            <span className="text-lg font-semibold tracking-tight text-foreground">
                                DzRender
                            </span>
                        </div>

                        {/* Desktop Links */}
                        <div className="hidden md:flex items-center gap-8">
                            <a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="text-sm text-muted-foreground hover:text-foreground transition-colors">Fonctionnalités</a>
                            <a href="#showcase" onClick={(e) => scrollToSection(e, 'showcase')} className="text-sm text-muted-foreground hover:text-foreground transition-colors">Galerie</a>
                            <a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')} className="text-sm text-muted-foreground hover:text-foreground transition-colors">Tarifs</a>
                            <Link to="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
                        </div>

                        <div className="hidden md:flex items-center gap-4">
                            <ModeToggle />
                            {session ? (
                                <Link to="/dashboard/create">
                                    <Button size="sm">
                                        Dashboard
                                    </Button>
                                </Link>
                            ) : (
                                <Button
                                    onClick={() => setIsModalOpen(true)}
                                    size="sm"
                                >
                                    Commencer maintenant
                                </Button>
                            )}
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden">
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="text-foreground p-1"
                            >
                                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu Overlay */}
                {isMobileMenuOpen && (
                    <div className="absolute top-full left-6 right-6 mt-4 bg-card border rounded-lg p-4 flex flex-col gap-4 md:hidden shadow-2xl">
                        <a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="text-muted-foreground hover:text-foreground px-4 py-2">Fonctionnalités</a>
                        <a href="#showcase" onClick={(e) => scrollToSection(e, 'showcase')} className="text-muted-foreground hover:text-foreground px-4 py-2">Galerie</a>
                        <a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')} className="text-muted-foreground hover:text-foreground px-4 py-2">Tarifs</a>
                        <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="text-muted-foreground hover:text-foreground px-4 py-2">Contact</Link>
                        {session ? (
                            <Link to="/dashboard/create">
                                <Button className="w-full">
                                    Dashboard
                                </Button>
                            </Link>
                        ) : (
                            <Button onClick={() => { setIsMobileMenuOpen(false); setIsModalOpen(true); }} className="w-full">
                                Commencer
                            </Button>
                        )}
                    </div>
                )}
            </nav>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Connexion</DialogTitle>
                        <DialogDescription>
                            Connectez-vous pour accéder à votre espace.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="pt-4">
                        <Button
                            onClick={handleGoogleSignIn}
                            variant="outline"
                            className="w-full h-12 gap-3"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    fill="#4285F4"
                                />
                                <path
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    fill="#34A853"
                                />
                                <path
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z"
                                    fill="#FBBC05"
                                />
                                <path
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    fill="#EA4335"
                                />
                            </svg>
                            Continuer avec Google
                        </Button>
                        <p className="text-xs text-center text-muted-foreground mt-4">
                            En continuant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};
