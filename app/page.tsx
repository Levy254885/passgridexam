import Link from "next/link";
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db, Resource } from "@/lib/firebase";
import Card from "@/components/Card";
export const revalidate = 300;
const cats = ["Essay writing", "Research papers", "Coursework", "Referencing", "Past papers", "Revision notes"];
export default async function Home() {
  let items: Resource[] = [];
  try { const s = await getDocs(query(collection(db, "resources"), where("status", "==", "published"), orderBy("publishedAt", "desc"), limit(8)));
    items = s.docs.map((d) => ({ id: d.id, ...d.data() } as Resource)); } catch {}
  return (<div><section className="rounded bg-brand-soft p-6 md:p-10"><h1 className="text-3xl font-extrabold md:text-4xl">Study resources that help you pass</h1>
    <p className="mt-2 max-w-xl text-slate-700">Writing guides, exam practice and revision material. Preview first, pay securely by card, unlock instantly.</p>
    <div className="mt-4 flex flex-wrap gap-2">{cats.map((c) => <Link key={c} href={`/resources?q=${encodeURIComponent(c)}`} className="rounded-full bg-white px-3 py-1.5 text-sm hover:text-brand">{c}</Link>)}</div></section>
    <h2 className="mb-3 mt-8 text-xl font-bold">Recently added</h2>
    {items.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map((r) => <Card key={r.id} r={r} />)}</div>
      : <p className="rounded border border-dashed p-6 text-slate-500">No published resources yet. Add some in Firestore (admin UI not built yet).</p>}</div>);
}
