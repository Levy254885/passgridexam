# Go-live checklist
1. Vercel env vars: NEXT_PUBLIC_FIREBASE_{API_KEY,AUTH_DOMAIN,PROJECT_ID,STORAGE_BUCKET,APP_ID}, NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dozqfm7t, NEXT_PUBLIC_SITE_URL. Check /debug, delete app/debug after.
2. Firebase: enable Email/Password; add your Vercel domain to Authorized domains; create Firestore + Storage; upgrade to Blaze (needed for Functions).
3. `firebase deploy --only firestore:rules,firestore:indexes,storage,functions` (secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET; params: SITE_URL, ADMIN_EMAIL).
4. Grant the functions service account "Service Account Token Creator" (signed download URLs).
5. Stripe webhook -> stripeWebhook URL, events: checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded. Test with card 4242 4242 4242 4242.
6. First admin: see README (claimFirstAdmin / one-time script). Then /admin -> Content to manage subjects, levels, boards, types, hero text.
7. Upload real, licensed resources. Have a lawyer review /terms /privacy /refunds.
8. App Check (optional but recommended): Firebase Console -> App Check -> register the web app with reCAPTCHA v3, set NEXT_PUBLIC_RECAPTCHA_SITE_KEY in Vercel, deploy, confirm traffic is "verified", then set ENFORCE_APP_CHECK=true in functions/.env and enforce for Firestore/Storage in the console.
9. Admin -> Content: logo, navigation links, promo banner, subjects/levels/boards/types.
