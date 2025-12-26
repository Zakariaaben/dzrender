export function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "DzRender",
    "alternateName": "DzRender Algérie",
    "url": "https://dzrender.com",
    "description": "Plateforme IA pour transformer des plans 2D en rendus 3D photoréalistes",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "Web",
    "browserRequirements": "JavaScript enabled",
    "offers": {
      "@type": "Offer",
      "name": "Pack Explorer",
      "description": "Pack de démarrage pour découvrir DzRender",
      "price": "500",
      "priceCurrency": "DZD",
      "availability": "https://schema.org/InStock"
    },
    "creator": {
      "@type": "Organization",
      "name": "DzRender Inc.",
      "url": "https://dzrender.com",
      "logo": "https://dzrender.com/logo-text.svg"
    },
    "featureList": [
      "Transformation 2D vers 3D",
      "Rendu photoréaliste",
      "Multiple résolutions",
      "Export haute qualité",
      "IA architecturale",
      "Visualisation rapide"
    ],
    "screenshot": "https://dzrender.com/screenshot.png",
    "sameAs": [
      "https://www.dzrender.com",
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
