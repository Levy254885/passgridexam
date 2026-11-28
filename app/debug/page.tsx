export default function Debug() {
  const e = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? "set, starts " + process.env.NEXT_PUBLIC_FIREBASE_API_KEY.slice(0, 4) : "MISSING",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "MISSING",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "MISSING",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "MISSING",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "MISSING",
    cloudinary: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "MISSING",
  };
  return <pre className="text-sm">{JSON.stringify(e, null, 2)}</pre>;
}
