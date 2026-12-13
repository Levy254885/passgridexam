import Link from "next/link";
import { collection, doc, getDoc, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { BadgeCheck, CreditCard, Download, Globe, Plus, Search, ShieldCheck } from "lucide-react";
import { db, Resource, img } from "@/lib/firebase";
import Card from "@/components/Card";
const hero = process.env.NEXT_PUBLIC_HERO_IMAGE; // optional Cloudinary public id
export default async function Home() {
  let items: Resource[] = []; let st: any = {};
  try { const s = await getDocs(query(collection(db, "resources"), where("status", "==", "published"), limit(40)));
    items = s.docs.map((d) => ({ id: d.id, ...d.data() } as any)).sort((a: any, b: any) => (b.publishedAt?.seconds ?? 0) - (a.publishedAt?.seconds ?? 0)).slice(0, 8) as Resource[]; } catch {}
  try { const sd = await getDoc(doc(db, "siteSettings", "main")); if (sd.exists()) st = sd.data(); } catch {}
  return (<div>
    <section className="relative -mt-6 overflow-hidden bg-gradient-to-br from-[#4a2216] via-[#b4492a] to-[#e9922f] text-white" style={hero ? { backgroundImage: `url(${img(hero, 1600)})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 md:py-24 md:px-10"><div className="max-w-3xl">
        <h1 className="text-4xl font-extrabold drop-shadow md:text-6xl">{st.heroTitle || "24/7 Study Resources"}</h1>
        <p className="mt-4 text-lg drop-shadow md:text-2xl">{st.heroSubtitle || "Find guides, past papers and model answers you can preview before you buy."}</p>
        <Link href="/resources" className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-pink-400 to-pink-600 px-8 py-4 text-base font-bold uppercase italic tracking-wide text-white shadow-lg ring-2 ring-pink-300/60 hover:from-pink-500">
          <Plus className="h-5 w-5 rounded-full bg-white/90 p-0.5 text-pink-600" />Browse Resources</Link>
        <p className="mt-8 text-lg drop-shadow md:text-xl">Or search the full PassGridExam library.</p>
        <form action="/resources" role="search" className="mt-4 flex overflow-hidden rounded bg-neutral-50 shadow-lg">
          <label htmlFor="hq" className="sr-only">Search study resources</label>
          <input id="hq" name="q" placeholder="Search study resources" className="min-w-0 flex-1 bg-transparent px-4 py-4 text-slate-900 outline-none md:text-lg" />
          <button aria-label="Search" className="bg-pink-50 px-5 text-sky-500 hover:bg-pink-100"><Search className="h-6 w-6" /></button></form></div></div></section>
    <section className="bg-slate-100"><ul className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 text-sm text-slate-600 md:grid-cols-4 md:text-base">
      {[[ShieldCheck, "Pay with M-Pesa or card"], [Download, "Instant access"], [BadgeCheck, "Preview before you buy"], [Globe, "Students worldwide"]].map(([I, t]: any) => <li key={t} className="flex items-center justify-center gap-2"><I className="h-5 w-5 text-slate-500" />{t}</li>)}</ul></section>
    <div className="mx-auto max-w-7xl px-4"><h2 className="mb-3 mt-10 text-xl font-bold">Recently added</h2>
      {items.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map((r) => <Card key={r.id} r={r} />)}</div>
        : <p className="rounded border border-dashed p-6 text-slate-500">No published resources yet. Add some from the admin dashboard.</p>}
      <h2 className="mb-6 mt-14 text-center text-2xl font-bold text-indigo-950">How PassGridExam Works</h2>
      <ol className="grid gap-8 text-center md:grid-cols-3">{[[Search, "Search & preview", "Find a resource by subject, level or exam board and read a free sample."], [CreditCard, "Pay securely", "Pay with M-Pesa or your card through Paystack. We never see your payment details."], [Download, "Download instantly", "Your purchase appears in your library as soon as payment is confirmed."]].map(([I, t, d]: any) => <li key={t}><I className="mx-auto h-12 w-12 rounded bg-sky-600 p-2.5 text-white" /><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></li>)}</ol></div></div>);
}
