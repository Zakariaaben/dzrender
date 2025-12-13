import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";

export default defineConfig({

	server: {
		
		allowedHosts: ["2d27b7d04a14.ngrok-free.app"],
		
	},
	plugins: [tsconfigPaths(), tailwindcss(), tanstackStart(), viteReact()],
});
