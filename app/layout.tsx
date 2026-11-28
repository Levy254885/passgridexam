import "./globals.css";
import Header from "@/components/Header";
import type { Metadata } from "next";
import { SITE } from "@/lib/firebase";
export const metadata: Metadata = { metadataBase: new URL(SITE), title: { default: "PassGridExam – Academic resources", template: "%s | PassGridExam" },
  description: "Academic writing guides, exam practice and study resources for students worldwide." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><Header /><main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-6">{children}</main>
    <footer className="border-t py-6 text-center text-xs text-slate-500">© PassGridExam · Payments by Stripe · We never store card details</footer></body></html>);
}
