import { adminDb, handle, HttpError, user } from "@/lib/server/admin";
import { fulfill } from "@/lib/server/fulfill";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
// Called when the buyer returns from Paystack, so access unlocks even if the webhook is a few seconds late.
export const POST = handle(async (req) => {
  const u = await user(req); const b = await req.json().catch(() => ({})); const orderId = String(b.orderId || "");
  if (!/^[A-Za-z0-9]{1,40}$/.test(orderId)) throw new HttpError(400, "Bad order id.");
  const o = await adminDb().doc(`orders/${orderId}`).get();
  if (!o.exists || o.data()!.uid !== u.uid) throw new HttpError(404, "Order not found.");
  if (o.data()!.status === "paid") return { status: "paid" };
  const key = process.env.PAYSTACK_SECRET_KEY; if (!key) throw new HttpError(500, "Payments are not configured yet.");
  const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(o.data()!.reference)}`, { headers: { Authorization: `Bearer ${key}` } });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.status) return { status: "unknown" };
  if (j.data.status !== "success") return { status: j.data.status || "pending" };
  return { status: await fulfill(orderId, j.data.reference, j.data.amount, j.data.currency) };
});
