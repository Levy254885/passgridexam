"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, fns, money } from "@/lib/firebase";
export default function User({ params }: { params: { id: string } }) {
  const [u, setU] = useState<any>(null); const [buys, setB] = useState<{ id: string; title: string }[]>([]); const [orders, setO] = useState<any[]>([]); const [msg, setMsg] = useState("");
  useEffect(() => { (async () => { const d = await getDoc(doc(db, "users", params.id)); setU(d.exists() ? d.data() : {});
    const p = await getDocs(query(collection(db, "purchases"), where("uid", "==", params.id)));
    setB(await Promise.all(p.docs.map(async (x) => { const id = x.data().resourceId; const r = await getDoc(doc(db, "resources", id)); return { id, title: r.exists() ? (r.data() as any).title : id }; })));
    const o = await getDocs(query(collection(db, "orders"), where("uid", "==", params.id))); setO(o.docs.map((x) => ({ id: x.id, ...x.data() }))); })().catch(() => setU({})); }, [params.id]);
  const dis = async (disabled: boolean) => { if (!confirm(disabled ? "Disable this account?" : "Re-enable this account?")) return; try { await httpsCallable(fns, "adminSetDisabled")({ uid: params.id, disabled }); setMsg("Updated."); } catch (e: any) { setMsg(e.message); } };
  if (!u) return <p>Loading…</p>;
  return (<div className="max-w-2xl"><Link href="/admin/users" className="text-sm text-sky-700">← All users</Link><h1 className="mt-2 break-all text-2xl font-bold">{u.email || params.id}</h1>
    <p className="break-all text-xs text-slate-500">{params.id}</p><div className="mt-3 flex gap-3 text-sm"><button onClick={() => dis(true)} className="text-red-600">Disable account</button><button onClick={() => dis(false)} className="text-sky-700">Enable account</button></div><p role="status" className="text-sm">{msg}</p>
    <h2 className="mb-2 mt-6 font-bold">Purchased resources</h2><ul className="divide-y rounded border text-sm">{buys.map((b) => <li key={b.id} className="p-3"><Link className="text-sky-700" href={`/admin/resources/${b.id}`}>{b.title}</Link></li>)}{!buys.length && <li className="p-3 text-slate-500">None.</li>}</ul>
    <h2 className="mb-2 mt-6 font-bold">Orders</h2><ul className="divide-y rounded border text-sm">{orders.map((o) => <li key={o.id} className="flex justify-between p-3"><Link className="text-sky-700" href={`/admin/orders/${o.id}`}>{o.id} · {o.status}</Link><b>{money(o.total, o.currency)}</b></li>)}{!orders.length && <li className="p-3 text-slate-500">None.</li>}</ul></div>);
}
