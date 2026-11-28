# PassGridExam – backend core (partial)
Included: Firestore + Storage rules, Cloud Functions (Stripe Checkout, verified webhook, signed downloads, admin roles), env template.
Frontend + admin (overview, resources editor with Cloudinary + private upload, orders, users). Still missing: CMS for homepage/categories, academic-writing/exam pages, order history, screenshots, Lighthouse. Secrets also needed: CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.

## Setup
1. `firebase init` (Firestore, Functions, Storage) in this folder; `cd functions && npm i`.
2. Secrets: `firebase functions:secrets:set STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`; set SITE_URL param.
3. `firebase deploy --only firestore:rules,storage,functions`.
4. Stripe: add webhook endpoint = deployed `stripeWebhook` URL, events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Test with card 4242 4242 4242 4242.
5. First admin: create the user, then run once locally with a service account (never commit it):
   `node -e "require('firebase-admin').initializeApp();require('firebase-admin').auth().setCustomUserClaims('<UID>',{admin:true})"`
## Data
resources.price is an integer in minor units (cents). Private file path goes in resourcesPrivate/{resourceId}.path (Storage, under private/). Purchases use id `${uid}_${resourceId}`.

## Run
cp .env.example .env.local (fill Firebase values); npm i; npm run dev. Deploy functions per above. Needs a Firestore composite index for status+publishedAt and for filter combos (the console links you to create them on first query).

## Preview mode
`PREVIEW=1 npm run dev` swaps Firebase for in-memory sample data (see preview/) so every page renders without a backend. Never set PREVIEW in production.
