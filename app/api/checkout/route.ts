import Stripe from "stripe";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, handle, HttpError, user } from "@/lib/server/admin";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
// Prices always come from Firestore, never from the browser.
export const POST = handle(async (req) => {
  const u = await user(req); const body = await req.json().catch(() => ({}));
  const ids = Array.from(new Set((body.resourceIds || []).map(String))).filter((x: any) => /^[A-Za-z0-9]{1,40}$/.test(x)).slice(0, 20) as string[];
  if (!ids.length) throw new HttpError(400, "Your cart is empty.");
  if (!process.env.STRIPE_SECRET_KEY) throw new HttpError(500, "Payments are not configured yet (STRIPE_SECRET_KEY).");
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
  const currency = items[0].currency || "usd";
  if (items.some((i) => (i.currency || "usd") !== currency)) throw new HttpError(400, "Your cart mixes currencies. Buy them separately.");
  const orderRef = db.collection("orders").doc();
  await orderRef.set({ uid: u.uid, status: "pending", currency, resourceIds: ids, total: items.reduce((s, i) => s + i.price, 0), createdAt: FieldValue.serverTimestamp() });
  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const session = await new Stripe(process.env.STRIPE_SECRET_KEY).checkout.sessions.create({
    mode: "payment", customer_email: u.email, client_reference_id: orderRef.id, metadata: { orderId: orderRef.id, uid: u.uid },
    line_items: items.map((i) => ({ quantity: 1, price_data: { currency, unit_amount: i.price, product_data: { name: i.title } } })),
    success_url: `${site}/dashboard?order=${orderRef.id}`, cancel_url: `${site}/cart?cancelled=1` });
  await orderRef.update({ stripeSessionId: session.id });
  return { url: session.url };
});
