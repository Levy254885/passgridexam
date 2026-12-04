import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
export class HttpError extends Error { constructor(public status: number, m: string) { super(m); } }
function credentials() {
  const raw = (process.env.FIREBASE_SERVICE_ACCOUNT || "").trim();
  if (!raw) throw new HttpError(500, "Server not configured: FIREBASE_SERVICE_ACCOUNT is missing.");
  try { return JSON.parse(raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString()); } catch { throw new HttpError(500, "FIREBASE_SERVICE_ACCOUNT is not valid JSON."); }
}
const app = () => getApps()[0] ?? initializeApp({ credential: cert(credentials()) });
export const adminDb = () => getFirestore(app());
export const adminAuth = () => getAuth(app());
export async function user(req: Request) {
  const h = req.headers.get("authorization") || ""; const t = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!t) throw new HttpError(401, "Please sign in first.");
  try { return await adminAuth().verifyIdToken(t); } catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(401, "Session expired. Please sign in again."); }
}
export async function adminUser(req: Request) { const u = await user(req); if (!u.admin) throw new HttpError(403, "Admins only."); return u; }
export const handle = (fn: (req: Request, ctx: any) => Promise<any>) => async (req: Request, ctx: any) => {
  try { return Response.json(await fn(req, ctx)); } catch (e: any) { return Response.json({ error: e.message || "Server error" }, { status: e.status || 500 }); }
};
