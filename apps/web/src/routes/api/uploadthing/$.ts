import { uploadRouter } from "@/server/uploadthing";
import { createFileRoute } from "@tanstack/react-router";
import { createRouteHandler } from "uploadthing/server";


const handler = createRouteHandler({
  router: uploadRouter,
});

export const Route = createFileRoute("/api/uploadthing/$")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const resp = await handler(request);
        return resp;
      },
      POST: async ({ request }) => {
        return handler(
          new Request(request.url, {
            method: request.method,
            body: request.body,
            headers: request.headers,
            // signal: request.signal, // <-- OMIT THIS AS IT'S GETTING PREMATURELY TRIGGERED
          }),
        );
      },
    },
  },
});