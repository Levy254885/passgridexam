const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
const Stripe = require("stripe");
admin.initializeApp();
const db = admin.firestore();
const OPT = { enforceAppCheck: process.env.ENFORCE_APP_CHECK === "true" }; // set ENFORCE_APP_CHECK=true in functions/.env once App Check is live
const STRIPE_KEY = defineSecret("STRIPE_SECRET_KEY");
const WEBHOOK = defineSecret("STRIPE_WEBHOOK_SECRET");
const SITE_URL = defineString("SITE_URL"); // e.g. https://passgridexam.com

// Prices always come from Firestore, never from the browser.
exports.createCheckoutSession = onCall({ ...OPT, secrets: [STRIPE_KEY] }, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const ids = [...new Set((req.data.resourceIds || []).map(String))].filter((x) => /^[A-Za-z0-9]{1,40}$/.test(x)).slice(0, 20);
  if (!ids.length) throw new HttpsError("invalid-argument", "Cart is empty.");
  const uid = req.auth.uid;
  const recent = await db.collection("orders").where("uid", "==", uid).where("createdAt", ">", new Date(Date.now() - 60000)).get();
  if (recent.size >= 5) throw new HttpsError("resource-exhausted", "Too many checkout attempts. Wait a minute.");
  const items = [];
  for (const id of ids) {
    const [r, owned] = await Promise.all([
      db.doc(`resources/${id}`).get(), db.doc(`purchases/${uid}_${id}`).get()]);
    if (!r.exists || r.data().status !== "published") throw new HttpsError("not-found", `Unavailable: ${id}`);
    if (owned.exists) throw new HttpsError("already-exists", `Already purchased: ${r.data().title}`);
    items.push({ id, ...r.data() });
  }
  const currency = items[0].currency || "usd";
  if (items.some((i) => (i.currency || "usd") !== currency))
    throw new HttpsError("invalid-argument", "Mixed currencies in one order.");
  const orderRef = db.collection("orders").doc();
  await orderRef.set({ uid, status: "pending", currency, resourceIds: ids,
    total: items.reduce((s, i) => s + i.price, 0), createdAt: admin.firestore.FieldValue.serverTimestamp() });
  const stripe = new Stripe(STRIPE_KEY.value());
  const session = await stripe.checkout.sessions.create({
    mode: "payment", customer_email: req.auth.token.email,
    client_reference_id: orderRef.id, metadata: { orderId: orderRef.id, uid },
    line_items: items.map((i) => ({ quantity: 1, price_data: { currency,
      unit_amount: i.price, product_data: { name: i.title } } })), // price in minor units
    success_url: `${SITE_URL.value()}/dashboard?order=${orderRef.id}`,
    cancel_url: `${SITE_URL.value()}/cart?cancelled=1`,
  });
  await orderRef.update({ stripeSessionId: session.id });
  return { url: session.url };
});

exports.stripeWebhook = onRequest({ secrets: [STRIPE_KEY, WEBHOOK] }, async (req, res) => {
  const stripe = new Stripe(STRIPE_KEY.value());
  let event;
  try { event = stripe.webhooks.constructEvent(req.rawBody, req.headers["stripe-signature"], WEBHOOK.value()); }
  catch { return res.status(400).send("Bad signature"); }
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    if (s.payment_status === "paid") {
      await db.runTransaction(async (tx) => {
        const evRef = db.doc(`stripeEvents/${event.id}`);
        if ((await tx.get(evRef)).exists) return; // duplicate delivery
        const oRef = db.doc(`orders/${s.metadata.orderId}`);
        const o = await tx.get(oRef);
        if (!o.exists || o.data().uid !== s.metadata.uid) return;
        tx.set(evRef, { at: admin.firestore.FieldValue.serverTimestamp() });
        tx.update(oRef, { status: "paid", paymentIntent: s.payment_intent, paidAt: admin.firestore.FieldValue.serverTimestamp() });
        for (const id of o.data().resourceIds)
          tx.set(db.doc(`purchases/${s.metadata.uid}_${id}`), { uid: s.metadata.uid, resourceId: id,
            orderId: oRef.id, createdAt: admin.firestore.FieldValue.serverTimestamp() }); // deterministic id => no duplicates
      });
    }
  }
  if (event.type === "charge.refunded" && event.data.object.refunded) { // full refund: remove access
    const q = await db.collection("orders").where("paymentIntent", "==", event.data.object.payment_intent).limit(1).get();
    if (!q.empty) { const o = q.docs[0], b = db.batch();
      for (const id of o.data().resourceIds) b.delete(db.doc(`purchases/${o.data().uid}_${id}`));
      b.update(o.ref, { status: "refunded" }); await b.commit(); }
  }
  res.json({ received: true });
});

// Server-side access check; 5-minute signed URL. Private path lives in resourcesPrivate (no client access).
exports.getDownloadUrl = onCall(OPT, async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const id = String(req.data.resourceId || "");
  if (!/^[A-Za-z0-9]{1,40}$/.test(id)) throw new HttpsError("invalid-argument", "Bad id.");
  if (!(await db.doc(`purchases/${req.auth.uid}_${id}`).get()).exists)
    throw new HttpsError("permission-denied", "Not purchased.");
  const p = await db.doc(`resourcesPrivate/${id}`).get();
  if (!p.exists) throw new HttpsError("not-found", "File missing.");
  const [url] = await admin.storage().bucket().file(p.data().path)
    .getSignedUrl({ action: "read", expires: Date.now() + 5 * 60 * 1000 });
  return { url };
});

// Only existing admins can grant admin. First admin: see README (one-time script).
exports.setAdminRole = onCall(OPT, async (req) => {
  if (!req.auth?.token.admin) throw new HttpsError("permission-denied", "Admins only.");
  await admin.auth().setCustomUserClaims(String(req.data.uid), { admin: !!req.data.admin });
  return { ok: true };
});

// ---- Admin helpers ----
const CLD_KEY = defineSecret("CLOUDINARY_API_KEY"), CLD_SECRET = defineSecret("CLOUDINARY_API_SECRET");
const needAdmin = (req) => { if (!req.auth?.token.admin) throw new HttpsError("permission-denied", "Admins only."); };
exports.cloudinarySignature = onCall({ ...OPT, secrets: [CLD_KEY, CLD_SECRET] }, async (req) => {
  needAdmin(req);
  const crypto = require("crypto"); const timestamp = Math.floor(Date.now() / 1000); const { resourceId, kind } = req.data || {};
  const folder = kind === "branding" ? "passgridexam/branding" : /^[A-Za-z0-9]{1,40}$/.test(resourceId || "") ? "passgridexam/resources/" + resourceId : "passgridexam/covers";
  const signature = crypto.createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${CLD_SECRET.value()}`).digest("hex");
  return { timestamp, folder, signature, apiKey: CLD_KEY.value() };
});
exports.adminSetPrivatePath = onCall(OPT, async (req) => {
  needAdmin(req); const { resourceId, path } = req.data;
  if (!/^private\/[\w\-./ ]+$/.test(path) || path.includes("..")) throw new HttpsError("invalid-argument", "Bad path.");
  await db.doc(`resourcesPrivate/${resourceId}`).set({ path }); return { ok: true };
});
exports.onUserCreate = require("firebase-functions/v1").auth.user().onCreate((u) =>
  db.doc(`users/${u.uid}`).set({ email: u.email || "", displayName: u.displayName || "", createdAt: admin.firestore.FieldValue.serverTimestamp() }));

exports.adminSetDisabled = onCall(OPT, async (req) => {
  needAdmin(req); await admin.auth().updateUser(String(req.data.uid), { disabled: !!req.data.disabled }); return { ok: true };
});
