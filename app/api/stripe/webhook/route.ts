import Stripe from "stripe";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/server/admin";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const raw = await req.text(); let event: Stripe.Event;
  try { event = new Stripe(process.env.STRIPE_SECRET_KEY || "x").webhooks.constructEvent(raw, req.headers.get("stripe-signature") || "", process.env.STRIPE_WEBHOOK_SECRET || ""); }
  catch { return new Response("Bad signature", { status: 400 }); }
  try {
    const db = adminDb();
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const s = event.data.object as Stripe.Checkout.Session; const orderId = s.metadata?.orderId, uid = s.metadata?.uid;
      if (s.payment_status === "paid" && orderId && uid) await db.runTransaction(async (tx) => {
        const evRef = db.doc(`stripeEvents/${event.id}`), oRef = db.doc(`orders/${orderId}`);
        const [ev, o] = await Promise.all([tx.get(evRef), tx.get(oRef)]);
        if (ev.exists || !o.exists || o.data()!.uid !== uid) return; // duplicate delivery or mismatch
        tx.set(evRef, { at: FieldValue.serverTimestamp() });
        tx.update(oRef, { status: "paid", paymentIntent: typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? null, paidAt: FieldValue.serverTimestamp() });
        for (const id of o.data()!.resourceIds) tx.set(db.doc(`purchases/${uid}_${id}`), { uid, resourceId: id, orderId, createdAt: FieldValue.serverTimestamp() }); // deterministic id: no duplicates
      });
    }
    if (event.type === "charge.refunded" && (event.data.object as Stripe.Charge).refunded) { // full refund: remove access
      const pi = (event.data.object as Stripe.Charge).payment_intent;
      const q = await db.collection("orders").where("paymentIntent", "==", typeof pi === "string" ? pi : pi?.id).limit(1).get();
      if (!q.empty) { const o = q.docs[0], b = db.batch();
        for (const id of o.data().resourceIds) b.delete(db.doc(`purchases/${o.data().uid}_${id}`));
        b.update(o.ref, { status: "refunded" }); await b.commit(); }
    }
    return Response.json({ received: true });
  } catch (e: any) { return Response.json({ error: e.message || "error" }, { status: 500 }); } // 500 makes Stripe retry
}
