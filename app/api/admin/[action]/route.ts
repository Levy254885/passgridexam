import { v2 as cloudinary } from "cloudinary";
import { adminAuth, adminDb, adminUser, handle, HttpError, user } from "@/lib/server/admin";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
const ID = /^[A-Za-z0-9]{1,40}$/;
export const POST = handle(async (req, ctx) => {
  const action = ctx.params.action; const b = await req.json().catch(() => ({}));
  if (action === "claim-first") { // one-time: the account whose UID equals ADMIN_UID becomes admin
    const u = await user(req);
    if (!process.env.ADMIN_UID || u.uid !== process.env.ADMIN_UID) throw new HttpError(403, "This account is not the owner account (check ADMIN_UID).");
    await adminAuth().setCustomUserClaims(u.uid, { admin: true }); return { ok: true };
  }
  await adminUser(req);
  if (action === "signature") {
    const rid = ID.test(b.resourceId || "") ? b.resourceId : ""; const priv = b.kind === "private";
    if (priv && !rid) throw new HttpError(400, "Missing resource id.");
    const folder = b.kind === "branding" ? "passgridexam/branding" : priv ? `passgridexam/private/${rid}` : rid ? `passgridexam/resources/${rid}` : "passgridexam/covers";
    const timestamp = Math.floor(Date.now() / 1000); const toSign: any = { folder, timestamp, ...(priv ? { type: "authenticated" } : {}) };
    if (!process.env.CLOUDINARY_API_SECRET || !process.env.CLOUDINARY_API_KEY) throw new HttpError(500, "Cloudinary is not configured (CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET).");
    return { apiKey: process.env.CLOUDINARY_API_KEY, timestamp, folder, signature: cloudinary.utils.api_sign_request(toSign, process.env.CLOUDINARY_API_SECRET) };
  }
  if (action === "private-file") {
    if (!ID.test(b.resourceId || "") || typeof b.public_id !== "string" || !b.public_id.startsWith("passgridexam/private/")) throw new HttpError(400, "Bad file reference.");
    await adminDb().doc(`resourcesPrivate/${b.resourceId}`).set({ public_id: b.public_id, resource_type: String(b.resource_type || "raw"), format: String(b.format || "") }); return { ok: true };
  }
  if (action === "set-role") { await adminAuth().setCustomUserClaims(String(b.uid), { admin: !!b.admin }); return { ok: true }; }
  if (action === "disable") { await adminAuth().updateUser(String(b.uid), { disabled: !!b.disabled }); return { ok: true }; }
  throw new HttpError(404, "Unknown action.");
});
