import "./globals.css";
import Header from "@/components/Header";
import type { Metadata } from "next";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { SITE, db, missingConfig } from "@/lib/firebase";
export const dynamic = "force-dynamic"; // no caching: render every request
export const metadata: Metadata = { metadataBase: new URL(SITE), title: { default: "PassGridExam – Academic resources", template: "%s | PassGridExam" },
  description: "Academic writing guides, exam practice and study resources for students worldwide." };
export default async function Root({ children }: { children: React.ReactNode }) {
  let st: any = {}; try { const d = await getDoc(doc(db, "siteSettings", "main")); if (d.exists()) st = d.data(); } catch {}
  return (<html lang="en"><body>{st.promo?.enabled && st.promo?.text && (st.promo.href ? <a href={st.promo.href} className="block bg-pink-100 px-4 py-2 text-center text-sm font-medium text-pink-900">{st.promo.text}</a> : <p className="bg-pink-100 px-4 py-2 text-center text-sm font-medium text-pink-900">{st.promo.text}</p>)}<Header settings={{ logo: st.logo, navLinks: st.navLinks }} />
    {missingConfig.length > 0 && <div role="alert" className="bg-red-600 px-4 py-2 text-center text-sm text-white">Site setup incomplete: missing {missingConfig.join(", ")}. Add them in Vercel → Settings → Environment Variables, then redeploy.</div>}
    <main className="min-h-[70vh] pb-10 pt-6">{children}</main>
    <footer className="border-t bg-slate-50 py-8 text-sm text-slate-600"><div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-3">
      <div><p className="font-bold text-slate-900">PassGridExam</p><p className="mt-1">Academic writing guides, exam practice and study resources for students worldwide.</p></div>
      <div><p className="font-bold text-slate-900">Explore</p><ul className="mt-1 space-y-1"><li><Link href="/resources">All resources</Link></li><li><Link href="/academic-writing">Academic writing</Link></li><li><Link href="/exams">Exams</Link></li><li><Link href="/contact">Contact</Link></li><li><Link href="/terms">Terms</Link></li><li><Link href="/privacy">Privacy</Link></li><li><Link href="/refunds">Refunds</Link></li></ul></div>
      <div><p className="font-bold text-slate-900">Support</p><ul className="mt-1 space-y-1"><li><a href="tel:+14245883304">+1 (424) 588-3304</a></li><li><a href="mailto:topliveexams@gmail.com" className="break-all">topliveexams@gmail.com</a></li></ul></div></div>
    <p className="mt-6 text-center text-xs text-slate-500">© PassGridExam · Payments by Paystack · We never store card details</p></footer></body></html>);
}
