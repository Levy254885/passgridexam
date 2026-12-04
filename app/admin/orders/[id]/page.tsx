"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, money } from "@/lib/firebase";
const fmt = (t: any) => (t?.seconds ? new Date(t.seconds * 1000).toLocaleString() : "-");
export default function Order({ params }: { params: { id: string } }) {
  const [o, setO] = useState<any>(null); const [titles, setT] = useState<Record<string, string>>({}); const [email, setE] = useState(""); const [miss, setMiss] = useState(false);
  useEffect(() => { (async () => { const d = await getDoc(doc(db, "orders", params.id)); if (!d.exists()) { setMiss(true); return; } const x: any = d.data(); setO(x);
    const t: Record<string, string> = {}; await Promise.all((x.resourceIds || []).map(async (id: string) => { const r = await getDoc(doc(db, "resources", id)); t[id] = r.exists() ? (r.data() as any).title : id; })); setT(t);
    const u = await getDoc(doc(db, "users", x.uid)); if (u.exists()) setE((u.data() as any).email); })().catch(() => setMiss(true)); }, [params.id]);
  if (miss) return <p role="alert">Order not found.</p>; if (!o) return <p>Loading…</p>;
  const row = (k: string, v: any) => <tr className="border-b"><th className="w-40 p-2 text-left font-medium text-slate-500">{k}</th><td className="break-all p-2">{v}</td></tr>;
  return (<div className="max-w-2xl"><Link href="/admin/orders" className="text-sm text-sky-700">← All orders</Link><h1 className="mt-2 text-2xl font-bold">Order {params.id}</h1>
    <table className="mt-4 w-full text-sm"><tbody>{row("Status", o.status)}{row("Total", money(o.total, o.currency))}{row("Customer", <Link className="text-sky-700" href={`/admin/users/${o.uid}`}>{email || o.uid}</Link>)}
      {row("Created", fmt(o.createdAt))}{row("Paid", fmt(o.paidAt))}{row("Stripe session", o.stripeSessionId || "-")}
      {row("Stripe payment", o.paymentIntent ? <a className="text-sky-700" target="_blank" rel="noreferrer" href={`https://dashboard.stripe.com/payments/${o.paymentIntent}`}>{o.paymentIntent}</a> : "-")}</tbody></table>
    <h2 className="mb-2 mt-6 font-bold">Resources in this order</h2><ul className="divide-y rounded border text-sm">{(o.resourceIds || []).map((id: string) => <li key={id} className="p-3"><Link className="text-sky-700" href={`/admin/resources/${id}`}>{titles[id] || id}</Link></li>)}</ul></div>);
}
