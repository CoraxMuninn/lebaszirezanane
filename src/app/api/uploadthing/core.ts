import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@/auth";
import { isAtLeastAdmin } from "@/lib/rbac";

const f = createUploadthing();

export const ourFileRouter = {
  // Define an image uploader route with strict validation rules
  imageUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 4 } })
    .middleware(async () => {
      // 1. Authenticate session
      const session = await auth();

      // 2. Enforce Admin-only access role protection (OWNER or ADMIN)!
      const role = session?.user?.role;
      if (!role || !isAtLeastAdmin(role)) {
        throw new Error("دسترسی غیر مجاز - تنها مدیران مجاز به بارگذاری هستند.");
      }

      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // Returning the canonical CDN URL makes it available in the typed client
      // response. Persistence remains explicit in the relevant admin form.
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
