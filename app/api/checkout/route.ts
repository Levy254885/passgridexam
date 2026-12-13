import { FieldValue } from "firebase-admin/firestore";
import { adminDb, handle, HttpError, user } from "@/lib/server/admin";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
// Prices always come from Firestore, never from the browser. Amounts are in minor units (KES 499.00 = 49900).
export const POST = handle(async (req) => {
  const u = await user(req); const body = await req.json().catch(() => ({}));
  const ids = Array.from(new Set((body.resourceIds || []).map(String))).filter((x: any) => /^[A-Za-z0-9]{1,40}$/.test(x)).slice(0, 20) as string[];
  if (!ids.length) throw new HttpError(400, "Your cart is empty.");
  if (!u.email) throw new HttpError(400, "Your account needs an email address.");
  const key = process.env.PAYSTACK_SECRET_KEY; if (!key) throw new HttpError(500, "Payments are not configured yet (PAYSTACK_SECRET_KEY).");
  const db = adminDb();
  const mine = await db.collection("orders").where("uid", "==", u.uid).limit(50).get();
  if (mine.docs.filter((d) => (d.data().createdAt?.toMillis?.() ?? 0) > Date.now() - 60000).length >= 5) throw new HttpError(429, "Too many checkout attempts. Wait a minute.");
  const items: any[] = [];
  for (const id of ids) {
    const [r, owned] = await Promise.all([db.doc(`resources/${id}`).get(), db.doc(`purchases/${u.uid}_${id}`).get()]);
    if (!r.exists || r.data()!.status !== "published") throw new HttpError(404, "A resource in your cart is no longer available.");
    if (owned.exists) throw new HttpError(409, `You already own: ${r.data()!.title}`);
    items.push({ id, ...r.data() });
  }
  const currency = String(items[0].currency || "kes").toLowerCase();
  if (items.some((i) => String(i.currency || "kes").toLowerCase() !== currency)) throw new HttpError(400, "Your cart mixes currencies. Buy them separately.");
  const total = items.reduce((s, i) => s + i.price, 0);
  const orderRef = db.collection("orders").doc(); const reference = `pg_${orderRef.id}`;
  await orderRef.set({ uid: u.uid, status: "pending", currency, resourceIds: ids, total, reference, gateway: "paystack", createdAt: FieldValue.serverTimestamp() });
  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const res = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: u.email, amount: total, currency: currency.toUpperCase(), reference, callback_url: `${site}/dashboard?order=${orderRef.id}`, metadata: { orderId: orderRef.id, uid: u.uid, cancel_action: `${site}/cart?cancelled=1` } }) });
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok || !j.status) throw new HttpError(502, j.message || "Could not start the payment. Please try again.");
  return { url: j.data.authorization_url };
});
