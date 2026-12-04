# PassGridExam setup (free Firebase plan: no Blaze, no Cloud Functions, no Firebase Storage)

Server logic runs as Next.js API routes on Vercel (/api/*). Private files live in Cloudinary as private ("authenticated") assets.

## 1. Firebase (Spark / free)
1. Authentication -> Sign-in method -> enable Email/Password. Settings -> Authorized domains -> add passgridexam.vercel.app (and your own domain later).
2. Firestore Database -> Create database (production mode) -> Rules tab -> paste the contents of `firestore.rules` -> Publish.
3. Project settings -> General -> Your apps -> Web app -> copy the config into the NEXT_PUBLIC_FIREBASE_* variables.
4. Project settings -> Service accounts -> Generate new private key. Open the downloaded .json, copy ALL of it, and paste it as the Vercel variable FIREBASE_SERVICE_ACCOUNT. Never commit it to GitHub. (Do NOT enable Storage or Functions.)

## 2. Cloudinary
Settings -> API Keys: copy API Key and API Secret into CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET. Settings -> Security -> tick "Allow delivery of PDF and ZIP files". Cloud name is dozqfm7t.

## 3. Stripe
Test mode: Developers -> API keys -> secret key -> STRIPE_SECRET_KEY. Developers -> Webhooks -> Add endpoint:
URL `https://passgridexam.vercel.app/api/stripe/webhook`, events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`. Copy the signing secret -> STRIPE_WEBHOOK_SECRET.
Check that Stripe supports your business country before going live.

## 4. Vercel variables (Project Settings -> Environment Variables, tick all environments)
NEXT_PUBLIC_FIREBASE_API_KEY, _AUTH_DOMAIN, _PROJECT_ID, _STORAGE_BUCKET, _APP_ID, NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_SITE_URL,
FIREBASE_SERVICE_ACCOUNT, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, ADMIN_UID (set in step 5).
After any change: Deployments -> Redeploy (untick "Use existing Build Cache"). Check /debug.

## 5. Make yourself admin
Register on the site. Firebase -> Authentication -> Users -> copy your "User UID" -> Vercel ADMIN_UID -> redeploy. Open /setup-admin, sign in, press "Make me admin". Then delete app/setup-admin from the repo.

## 6. Add content, then test
/admin -> Content (subjects, boards, logo, nav, banner) and Resources (create, upload cover + protected file, publish).
Buy one resource in Stripe test mode (card 4242 4242 4242 4242), confirm it appears in /dashboard and downloads.
