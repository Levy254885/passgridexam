import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./admin";
// Marks an order paid and unlocks its resources. Safe to call many times (webhook + redirect check).
export async function fulfill(orderId: string, reference: string, amount: number, currency: string) {
  const db = adminDb();
  return db.runTransaction(async (tx) => {
    const oRef = db.doc(`orders/${orderId}`); const o = await tx.get(oRef);
    if (!o.exists) return "missing"; const d = o.data()!;
    if (d.status !== "pending") return "already"; // paid, or refunded: never re-unlock
    if (d.reference !== reference || d.total !== amount || String(d.currency).toLowerCase() !== String(currency).toLowerCase()) return "mismatch";
    tx.update(oRef, { status: "paid", paidAt: FieldValue.serverTimestamp() });
    for (const id of d.resourceIds) tx.set(db.doc(`purchases/${d.uid}_${id}`), { uid: d.uid, resourceId: id, orderId, createdAt: FieldValue.serverTimestamp() }); // deterministic id: no duplicates
    return "paid";
  });
}
