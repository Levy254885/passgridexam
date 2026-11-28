import "./globals.css";
import Header from "@/components/Header";
import type { Metadata } from "next";
import { SITE, missingConfig } from "@/lib/firebase";
export const metadata: Metadata = { metadataBase: new URL(SITE), title: { default: "PassGridExam – Academic resources", template: "%s | PassGridExam" },
  description: "Academic writing guides, exam practice and study resources for students worldwide." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><Header />
    {missingConfig.length > 0 && <div role="alert" className="bg-red-600 px-4 py-2 text-center text-sm text-white">Site setup incomplete: missing {missingConfig.join(", ")}. Add them in Vercel → Settings → Environment Variables, then redeploy.</div>}
    <main className="min-h-[70vh] pb-10 pt-6">{children}</main>
    <footer className="border-t py-6 text-center text-xs text-slate-500">© PassGridExam · Payments by Stripe · We never store card details</footer></body></html>);
}
