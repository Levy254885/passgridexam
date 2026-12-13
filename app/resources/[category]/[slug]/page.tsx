import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db, Resource, SITE, img, money } from "@/lib/firebase";
import AddToCart from "@/components/AddToCart";
import Card from "@/components/Card";
import SaveButton from "@/components/SaveButton";
async function get(slug: string) {
  const s = await getDocs(query(collection(db, "resources"), where("slug", "==", slug), where("status", "==", "published"), limit(1)));
  return s.empty ? null : ({ id: s.docs[0].id, ...s.docs[0].data() } as Resource);
}
export async function generateMetadata({ params }: { params: { category: string; slug: string } }): Promise<Metadata> {
  const r = await get(params.slug); if (!r) return {};
  const url = `${SITE}/resources/${r.subjectId}/${r.slug}`;
  return { title: r.seoTitle || r.title, description: r.seoDescription || r.description.slice(0, 155), alternates: { canonical: url },
    openGraph: { title: r.title, url, images: r.coverImage ? [img(r.coverImage, 1200)] : [] }, twitter: { card: "summary_large_image" } };
}
export default async function Page({ params }: { params: { category: string; slug: string } }) {
  const r = await get(params.slug); if (!r) notFound();
  const rel = (await getDocs(query(collection(db, "resources"), where("status", "==", "published"), where("subjectId", "==", r.subjectId), limit(5)))).docs.map((d) => ({ id: d.id, ...d.data() } as Resource)).filter((x) => x.id !== r.id).slice(0, 4);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: r.title, description: r.description, image: r.coverImage ? img(r.coverImage, 1200) : undefined,
    offers: { "@type": "Offer", price: (r.price / 100).toFixed(2), priceCurrency: r.currency.toUpperCase(), availability: "https://schema.org/InStock" } };
  return (<><article className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-[1fr_320px]"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <div><nav className="mb-2 text-xs text-slate-500">Resources / {r.subjectId}</nav><h1 className="text-2xl font-extrabold md:text-3xl">{r.title}</h1>
      <p className="mt-1 text-sm text-slate-600">{r.subjectId} · {r.academicLevel} · {r.resourceType}{r.examinationBoard ? ` · ${r.examinationBoard}` : ""}</p>
      <p className="mt-4 whitespace-pre-line">{r.description}</p>
      <h2 className="mb-2 mt-6 text-lg font-bold">Preview</h2>
      <div className="relative max-h-72 overflow-hidden rounded border bg-slate-50 p-4 text-sm"><p className="whitespace-pre-line">{r.previewContent || "No preview available."}</p>
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white" /></div>
      <p className="mt-2 text-xs text-slate-500">Full document unlocks after purchase.</p></div>
    <aside className="h-fit rounded border p-4 md:sticky md:top-20"><p className="text-3xl font-extrabold">{money(r.price, r.currency)}</p>
      <div className="mt-3"><AddToCart id={r.id} /></div><SaveButton id={r.id} /><p className="mt-3 text-xs text-slate-500">Pay with M-Pesa or card via Paystack. Instant access in your library.</p></aside></article>{rel.length > 0 && <section className="mx-auto mt-10 max-w-6xl px-4"><h2 className="mb-3 text-xl font-bold">Related resources</h2><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{rel.map((x) => <Card key={x.id} r={x} />)}</div></section>}</>);
}
