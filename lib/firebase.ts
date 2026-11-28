import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";
const app = getApps()[0] ?? initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID });
export const db = getFirestore(app);
export const auth = getAuth(app);
export const fns = getFunctions(app);
export type Resource = { id: string; title: string; slug: string; description: string; subjectId: string; academicLevel: string;
  resourceType: string; examinationBoard?: string; price: number; currency: string; coverImage?: string; previewContent?: string;
  keywords?: string[]; seoTitle?: string; seoDescription?: string };
export const money = (n: number, c = "usd") => new Intl.NumberFormat("en", { style: "currency", currency: c }).format(n / 100);
export const img = (id?: string, w = 480) => id ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/f_auto,q_auto,w_${w}/${id}` : "";
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://passgridexam.com";

export const storage = getStorage(app);
