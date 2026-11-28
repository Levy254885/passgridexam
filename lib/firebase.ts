import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const app = getApps()[0] ?? initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

export const db = getFirestore(app);
// Browser-only: these validate the API key when created, which crashed the server build when env vars were missing.
export const auth = (typeof window !== "undefined" ? getAuth(app) : null) as unknown as ReturnType<typeof getAuth>;
export const fns = (typeof window !== "undefined" ? getFunctions(app) : null) as unknown as ReturnType<typeof getFunctions>;
export const storage = (typeof window !== "undefined" ? getStorage(app) : null) as unknown as ReturnType<typeof getStorage>;

export type Resource = {
  id: string; title: string; slug: string; description: string; subjectId: string; academicLevel: string;
  resourceType: string; examinationBoard?: string; price: number; currency: string; coverImage?: string;
  previewContent?: string; keywords?: string[]; seoTitle?: string; seoDescription?: string;
};

export const money = (n: number, c = "usd") =>
  new Intl.NumberFormat("en", { style: "currency", currency: c }).format(n / 100);
export const img = (id?: string, w = 480) =>
  id ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/f_auto,q_auto,w_${w}/${id}` : "";
export { SITE } from "./site";
