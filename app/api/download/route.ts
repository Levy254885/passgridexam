import { v2 as cloudinary } from "cloudinary";
import { adminDb, handle, HttpError, user } from "@/lib/server/admin";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
// Only buyers get a link, and it expires after 5 minutes. Files live as private ("authenticated") Cloudinary assets.
export const POST = handle(async (req) => {
  const u = await user(req); const body = await req.json().catch(() => ({})); const id = String(body.resourceId || "");
  if (!/^[A-Za-z0-9]{1,40}$/.test(id)) throw new HttpError(400, "Bad resource id.");
  const db = adminDb();
  if (!(await db.doc(`purchases/${u.uid}_${id}`).get()).exists) throw new HttpError(403, "You have not purchased this resource.");
  const p = await db.doc(`resourcesPrivate/${id}`).get(); if (!p.exists) throw new HttpError(404, "The file has not been uploaded yet. Please contact support.");
  const d = p.data()!;
  cloudinary.config({ cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true });
  const url = (cloudinary.utils as any).private_download_url(d.public_id, d.format || undefined, { resource_type: d.resource_type || "raw", type: "authenticated", attachment: true, expires_at: Math.floor(Date.now() / 1000) + 300 });
  return { url };
});
