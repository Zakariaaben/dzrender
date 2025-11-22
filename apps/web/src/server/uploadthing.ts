
import { createUploadthing, UploadThingError } from "uploadthing/server";
import type { FileRouter } from "uploadthing/server";
import { auth } from "@dzrender/auth";
import { createCaller } from "@dzrender/api/routers/index";

const f = createUploadthing();

const authenticateUser = async (req: Request) => {
  console.log("[UploadThing] Authenticating user...");
  console.log("[UploadThing] Request headers:", Object.fromEntries(req.headers.entries()));
  const data = await auth.api.getSession({ headers: req.headers });
  console.log("[UploadThing] Session data:", data);

  return data?.user;
};

// FileRouter for your app, can contain multiple FileRoutes
export const uploadRouter = {
  // Define as many FileRoutes as you like, each with a unique routeSlug
  uploadImage: f({
    image: {
      /**
       * For full list of options and defaults, see the File Route API reference
       * @see https://docs.uploadthing.com/file-routes#route-config
       */
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    // Set permissions and file types for this FileRoute
    .middleware(async ({ req }) => {
      try {
        console.log("[UploadThing] Middleware called!");
        // This code runs on your server before upload
        const user = await authenticateUser(req);

        // If you throw, the user will not be able to upload
        if (!user) {
          console.log("[UploadThing] User not authenticated, throwing error");
          throw new UploadThingError("Unauthorized");
        }

        console.log("[UploadThing] User authenticated:", user.id);

        const caller = createCaller({
          session: await auth.api.getSession({ headers: req.headers })
        })

        const creditsData = await caller.credits.getRemaining();
        console.log("[UploadThing] Credits remaining:", creditsData.remainingCredits);

        if (creditsData.remainingCredits <= 0) {
          console.log("[UploadThing] No credits remaining, throwing error");
          throw new UploadThingError("You do not have enough credits to upload files.");
        }

        console.log("[UploadThing] Middleware completed successfully");
        // Whatever is returned here is accessible in onUploadComplete as `metadata`
        return { userId: user.id };
      } catch (error) {
        console.error("[UploadThing] Middleware error:", error);
        throw error;
      }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // This code RUNS ON YOUR SERVER after upload
      console.log("Upload complete for userId:", metadata.userId);

      console.log("file url", file.ufsUrl);

      // !!! Whatever is returned here is sent to the clientside `onClientUploadComplete` callback
      return { uploadedBy: metadata.userId };
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
