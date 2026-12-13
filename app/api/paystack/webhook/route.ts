import crypto from "crypto";
import { adminDb } from "@/lib/server/admin";
import { fulfill } from "@/lib/server/fulfill";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const raw = await req.text(); const sig = req.headers.get("x-paystack-signature") || ""; const secret = process.env.PAYSTACK_SECRET_KEY || "";
  const h = crypto.createHmac("sha512", secret).update(raw).digest("hex");
  if (!secret || sig.length !== h.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(h))) return new Response("Bad signature", { status: 400 });
  let ev: any; try { ev = JSON.parse(raw); } catch { return new Response("Bad body", { status: 400 }); }
  try {
    const d = ev.data || {}; const db = adminDb();
    if (ev.event === "charge.success" && d.status === "success") {
      const q = await db.collection("orders").where("reference", "==", d.reference).limit(1).get();
      if (!q.empty) await fulfill(q.docs[0].id, d.reference, d.amount, d.currency);
    }
    if (ev.event === "refund.processed") { // full refunds made in the Paystack dashboard remove access
      const q = await db.collection("orders").where("reference", "==", d.transaction_reference || d.reference).limit(1).get();
      if (!q.empty) { const o = q.docs[0], b = db.batch(); for (const id of o.data().resourceIds) b.delete(db.doc(`purchases/${o.data().uid}_${id}`)); b.update(o.ref, { status: "refunded" }); await b.commit(); }
    }
    return Response.json({ received: true });
  } catch (e: any) { return Response.json({ error: e.message || "error" }, { status: 500 }); } // 500 makes Paystack retry
}
