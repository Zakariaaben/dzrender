# Rôle de l'Application : DzRender

## 🎯 Vision Globale
**DzRender** est une plateforme SaaS de visualisation architecturale propulsée par l'intelligence artificielle. Elle a pour vocation d'accélérer le processus créatif des architectes, décorateurs et designers en transformant instantanément des concepts 2D en visualisations 3D immersives.

L'objectif est de démocratiser le rendu architectural haut de gamme, traditionnellement long et coûteux, en le rendant accessible en quelques secondes via une interface web intuitive.

## 🚀 Fonctionnalités Principales

### 1. Transformation de Plans (2D → 3D)
L'application analyse les plans d'architecte (masse, étage) pour en extraire la structure et générer des élévations 3D réalistes. Elle comprend la différence entre murs, ouvertures et mobilier.

### 2. Réhabilitation de Façades
À partir d'une photo de l'existant ou d'un croquis de façade, l'IA propose des rénovations, applique de nouveaux matériaux ou change le style architectural tout en respectant la perspective d'origine.

### 3. Vues Isométriques & Intérieures
Génération de vues "écorchées" ou isométriques pour présenter l'agencement intérieur et la circulation des espaces de manière ludique et claire.

### 4. Rendu Rapide & Itératif
Permet aux créateurs de générer des dizaines de variantes (matériaux, ambiances, éclairages) en quelques clics pour valider des choix esthétiques avec leurs clients.

## 💎 Modèle Économique
L'application repose sur un modèle **Freemium / Crédits** :
- **Découverte** : Accès abordable pour tester l'outil (usage personnel).
- **Professionnel** : Accès complet pour les agences (Exports HD, usage commercial, support prioritaire, volume de crédits élevé).

## 🛠️ Stack Technique (Aperçu)
- **Frontend** : React 19, Vite, TanStack Router, Tailwind CSS v4, HeroUI.
- **Backend** : Node.js, TRPC (pour la communication type-safe).
- **Base de données** : Gérée via Drizzle ORM.
- **Authentification** : Better Auth (Social Login Google).
- **Architecture** : Monorepo (Turborepo) séparant l'application web, l'API, et les packages partagés.
