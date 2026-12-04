import { auth } from "./firebase";
// Calls our own server routes (Vercel) with the signed-in user's Firebase ID token.
export async function api(path: string, body: any = {}) {
  const t = await auth?.currentUser?.getIdToken(); if (!t) throw new Error("Please sign in first.");
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${t}` }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Request failed"); return j;
}
