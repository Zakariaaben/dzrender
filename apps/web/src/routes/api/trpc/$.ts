import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@dzrender/api/routers/index";
import { createContext } from "@dzrender/api/context";
import { createFileRoute } from "@tanstack/react-router";
import { waitUntil } from "@vercel/functions";

function handler({ request }: { request: Request }) {
	return fetchRequestHandler({
		req: request,
		router: appRouter,
		createContext: ({ req }) => createContext({ req, waitUntil }),
		endpoint: "/api/trpc",
	});
}

export const Route = createFileRoute("/api/trpc/$")({
	server: {
		handlers: {
			GET: handler,
			POST: handler,
		},
	},
});
