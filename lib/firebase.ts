import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
// Names of required env vars that are empty. Shown as a banner so a bad config never causes a silent blank page.
export const missingConfig = ([["API_KEY", cfg.apiKey], ["AUTH_DOMAIN", cfg.authDomain], ["PROJECT_ID", cfg.projectId], ["APP_ID", cfg.appId]] as const)
  .filter(([, v]) => !v).map(([k]) => `NEXT_PUBLIC_FIREBASE_${k}`);

// Firebase throws at creation if config is missing; never let that crash the whole page.
function safe<T>(f: () => T): T { try { return f(); } catch { return null as unknown as T; } }
const app = safe(() => getApps()[0] ?? initializeApp(cfg));
const browser = typeof window !== "undefined";
// App Check (bot protection): active only when a reCAPTCHA v3 site key is configured.
if (browser && process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && app) { try { initializeAppCheck(app, { provider: new ReCaptchaV3Provider(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY), isTokenAutoRefreshEnabled: true }); } catch {} }
export const db = safe(() => getFirestore(app));
export const auth = safe(() => (browser ? getAuth(app) : null)) as unknown as ReturnType<typeof getAuth>;
export const fns = safe(() => (browser ? getFunctions(app) : null)) as unknown as ReturnType<typeof getFunctions>;
export const storage = safe(() => (browser ? getStorage(app) : null)) as unknown as ReturnType<typeof getStorage>;

export type Resource = {
  id: string; title: string; slug: string; description: string; subjectId: string; academicLevel: string;
  resourceType: string; examinationBoard?: string; price: number; currency: string; coverImage?: string;
  previewContent?: string; keywords?: string[]; seoTitle?: string; seoDescription?: string;
};
export const money = (n: number, c = "usd") => new Intl.NumberFormat("en", { style: "currency", currency: c }).format(n / 100);
export const img = (id?: string, w = 480) =>
  id ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/f_auto,q_auto,w_${w}/${id}` : "";
export { SITE } from "./site";
