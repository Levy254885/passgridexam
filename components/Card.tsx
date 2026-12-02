import Link from "next/link";
import { Resource, img, money } from "@/lib/firebase";
export default function Card({ r }: { r: Resource }) {
  return (<Link href={`/resources/${r.subjectId}/${r.slug}`} className="group block rounded border border-slate-200 bg-white hover:border-brand">
    <div className="aspect-[4/3] bg-slate-100">{r.coverImage && <img src={img(r.coverImage)} alt="" loading="lazy" width={480} height={360} className="h-full w-full object-cover" />}</div>
    <div className="p-3"><p className="text-xs uppercase tracking-wide text-slate-500">{r.subjectId} · {r.academicLevel}</p>
      <h3 className="mt-1 line-clamp-2 font-semibold group-hover:text-brand">{r.title}</h3>
      <p className="mt-2 text-sm text-slate-600">{r.resourceType}</p><p className="mt-1 font-bold">{money(r.price, r.currency)}</p></div></Link>);
}
