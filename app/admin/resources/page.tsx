"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { db, money, Resource } from "@/lib/firebase";
export default function List() {
  const [items, setItems] = useState<(Resource & { status: string })[]>([]);
  const load = () => getDocs(query(collection(db, "resources"), orderBy("createdAt", "desc"))).then((s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() } as any))));
  useEffect(() => { load(); }, []);
  const set = async (id: string, status: string) => { await updateDoc(doc(db, "resources", id), { status, updatedAt: serverTimestamp(), ...(status === "published" ? { publishedAt: serverTimestamp() } : {}) }); load(); };
  return (<div><div className="flex items-center justify-between"><h1 className="text-2xl font-bold">Resources</h1><Link href="/admin/resources/new" className="rounded bg-brand px-3 py-2 text-sm text-white">New resource</Link></div>
    <ul className="mt-4 divide-y rounded border">{items.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"><span className="font-medium">{r.title} <i className="text-slate-500">({r.status})</i></span>
      <span className="flex gap-3"><b>{money(r.price, r.currency)}</b><Link href={`/admin/resources/${r.id}`} className="text-brand">Edit</Link>
        <button onClick={() => set(r.id, r.status === "published" ? "draft" : "published")}>{r.status === "published" ? "Unpublish" : "Publish"}</button>
        <button onClick={() => confirm("Archive?") && set(r.id, "archived")} className="text-red-600">Archive</button></span></li>)}</ul></div>);
}
