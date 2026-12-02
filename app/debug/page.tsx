import { missingConfig } from "@/lib/firebase";
export default function Debug() {
  return <pre className="mx-auto max-w-2xl p-4 text-sm">{JSON.stringify({ missing: missingConfig, projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || null, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || null,
    apiKeyStart: (process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "").slice(0, 4) || null, cloudinary: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || null }, null, 2)}</pre>;
}
