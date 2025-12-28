import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { NuqsAdapter } from 'nuqs/adapters/tanstack-router';
import { lazy, Suspense } from "react";

import {
	HeadContent,
	Outlet,
	Scripts,
	createRootRouteWithContext,
} from "@tanstack/react-router";
import appCss from "../index.css?url";
import type { QueryClient } from "@tanstack/react-query";

import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { AppRouter } from "@dzrender/api/routers/index";
import { JsonLd } from "@/components/seo/json-ld";

const TanStackRouterDevtools = import.meta.env.DEV
	? lazy(() =>
		import("@tanstack/react-router-devtools").then((mod) => ({
			default: mod.TanStackRouterDevtools,
		}))
	)
	: () => null;

const ReactQueryDevtools = import.meta.env.DEV
	? lazy(() =>
		import("@tanstack/react-query-devtools").then((mod) => ({
			default: mod.ReactQueryDevtools,
		}))
	)
	: () => null;

export interface RouterAppContext {
	trpc: TRPCOptionsProxy<AppRouter>;
	queryClient: QueryClient;
}
// TODO : Add logo.png, screenshot.png, og-image.png, twitter-image.png, favicon-16*16
export const Route = createRootRouteWithContext<RouterAppContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				name: "apple-mobile-web-app-title",
				content: "DzRender",
			},
			{
				title: "DzRender - Transformez vos plans 2D en rendus 3D photoréalistes avec l'IA",
			},
			{
				name: "description",
				content: "DzRender est le copilote IA qui transforme vos croquis et plans 2D en visualisations 3D photoréalistes en quelques secondes. Idéal pour architectes et designers algériens.",
			},
			{
				name: "keywords",
				content: "rendering IA, architecture 3D, plan 2D vers 3D, IA architecturale, visualisation Algérie, design architectural, AI rendering, architectural visualization, DzRender",
			},
			{
				name: "author",
				content: "DzRender",
			},
			{
				name: "robots",
				content: "index, follow",
			},
			{
				property: "og:title",
				content: "DzRender - Rendus Architecturaux par IA",
			},
			{
				property: "og:description",
				content: "Transformez vos plans 2D en rendus 3D photoréalistes en quelques secondes.",
			},
			{
				property: "og:type",
				content: "website",
			},
			{
				property: "og:url",
				content: "https://dzrender.com",
			},
			{
				property: "og:image",
				content: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4Zrp8ilbkxDgiNYBV9LAfmXhHnzOIdCs2uJSaF3",
			},
			{
				property: "og:site_name",
				content: "DzRender",
			},
			{
				property: "og:locale",
				content: "fr_DZ",
			},
			{
				property: "og:image:width",
				content: "1200",
			},
			{
				property: "og:image:height",
				content: "630",
			},
			{
				property: "og:image:alt",
				content: "Interface DzRender montrant un rendu architectural 3D",
			},
			{
				name: "twitter:card",
				content: "summary_large_image",
			},
			{
				name: "twitter:site",
				content: "@dzrender",
			},
			{
				name: "twitter:creator",
				content: "@dzrender",
			},
			{
				name: "twitter:title",
				content: "DzRender - Rendus Architecturaux par IA",
			},
			{
				name: "twitter:description",
				content: "Transformez vos plans 2D en rendus 3D photoréalistes en quelques secondes.",
			},
			{
				name: "twitter:image",
				content: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4Zrp8ilbkxDgiNYBV9LAfmXhHnzOIdCs2uJSaF3",
			},
			{
				name: "twitter:image:alt",
				content: "Interface DzRender montrant un rendu architectural 3D",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
			{
				rel: "icon",
				type: "image/png",
				sizes: "96x96",
				href: "/favicon-96x96.png",
			},
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg",
			},
			{
				rel: "shortcut icon",
				href: "/favicon.ico",
			},
			{
				rel: "apple-touch-icon",
				sizes: "180x180",
				href: "/apple-touch-icon.png",
			},
			{
				rel: "manifest",
				href: "/site.webmanifest",
			},
		],
	}),

	component: RootDocument,

});

function RootDocument() {
	return (
		<html lang="fr" suppressHydrationWarning>
			<head>
				<HeadContent />
			</head>
			<body>
				<NuqsAdapter>
					<ThemeProvider
						attribute="class"
						defaultTheme="light"
						enableSystem
						disableTransitionOnChange
					>
						<div className="grid h-svh grid-rows-[auto_1fr]">
							<Outlet />
						</div>
						<Toaster richColors />
						<JsonLd />
					</ThemeProvider>
					<Suspense>
						<TanStackRouterDevtools position="bottom-left" />
						<ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
					</Suspense>
					<Scripts />
				</NuqsAdapter>
			</body>
		</html>
	);
}
