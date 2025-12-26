import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
export default defineConfig({
	server: {
		allowedHosts: ["8c560d9a957a.ngrok-free.app"],
	},
	plugins: [
		tsconfigPaths(),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
		nitro({
			preset: "vercel",
			output: {
				dir: "../../.vercel/output",  // <-- Points to monorepo root
			},
			vercel: {
				functions: {
					runtime: "bun1.x",
				},
			},
		}),
	],
});