import { createUploadthing, UploadThingError } from "uploadthing/server";
import type { FileRouter } from "uploadthing/server";
import { auth } from "@dzrender/auth";
import { createCaller } from "@dzrender/api/routers/index";

const f = createUploadthing();

const authenticateUser = async (req: Request) => {
  const data = await auth.api.getSession({ headers: req.headers });
  return data?.user;
};

export const uploadRouter = {
  uploadImage: f({
    "image/png": {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
    "image/jpeg": {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      const user = await authenticateUser(req);

      if (!user) {
        throw new UploadThingError("Unauthorized");
      }

      const caller = createCaller({
        session: await auth.api.getSession({ headers: req.headers }),
        waitUntil: undefined,
        clientIp: req.headers.get("x-forwarded-for") || "unknown",
      })

      const creditsData = await caller.credits.getRemaining();

      if (creditsData.remainingCredits <= 0) {
        throw new UploadThingError("You do not have enough credits to upload files.");
      }

      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata }) => {
      return { uploadedBy: metadata.userId };
    }),

  studentDocument: f({
    "image/png": {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
    "image/jpeg": {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
    "application/pdf": {
      maxFileSize: "2MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      const user = await authenticateUser(req);

      if (!user) {
        throw new UploadThingError("Unauthorized");
      }

      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata }) => {
      return { uploadedBy: metadata.userId };
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
