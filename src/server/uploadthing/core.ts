import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/server/auth";

const f = createUploadthing();

async function requireUser(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) throw new UploadThingError("Silakan masuk dulu");
  return session.user;
}

// Route `image` mengizinkan semua image/*; SRS NFR-05 hanya JPG, PNG, WebP.
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function assertAllowedImages(files: readonly { type: string }[]) {
  const allowed = files.every((file) => ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase()));
  if (!allowed) throw new UploadThingError("Hanya file JPG, PNG, atau WebP yang boleh diunggah");
}

export const uploadRouter = {
  productImage: f({
    image: { maxFileSize: "2MB", maxFileCount: 10 },
  })
    .middleware(async ({ req, files }) => {
      const user = await requireUser(req);
      if (user.role !== "admin") throw new UploadThingError("Akses ditolak");
      assertAllowedImages(files);
      return { userId: user.id };
    })
    .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key })),

  reviewPhoto: f({
    image: { maxFileSize: "2MB", maxFileCount: 3 },
  })
    .middleware(async ({ req, files }) => {
      const user = await requireUser(req);
      if (user.role !== "customer") throw new UploadThingError("Akses ditolak");
      assertAllowedImages(files);
      return { userId: user.id };
    })
    .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key })),

  paymentProof: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
  })
    .middleware(async ({ req, files }) => {
      const user = await requireUser(req);
      assertAllowedImages(files);
      return { userId: user.id };
    })
    .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key })),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
