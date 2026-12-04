"use client";
import { useEffect, useState } from "react";
import { collection, getCountFromServer, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db, money } from "@/lib/firebase";
export default function Overview() {
  const [s, setS] = useState<any>(null); const [recent, setRecent] = useState<any[]>([]);
  useEffect(() => { (async () => {
    const n = (c: any) => getCountFromServer(c).then((x) => x.data().count);
    const [users, res, pub, orders] = await Promise.all([n(collection(db, "users")), n(collection(db, "resources")), n(query(collection(db, "resources"), where("status", "==", "published"))), n(query(collection(db, "orders"), where("status", "==", "paid")))]);
    const paid = await getDocs(query(collection(db, "orders"), where("status", "==", "paid"), limit(200)));
    setRecent([...paid.docs].sort((a, b) => (b.data().paidAt?.seconds ?? 0) - (a.data().paidAt?.seconds ?? 0)).slice(0, 5).map((d) => ({ id: d.id, ...d.data() })));
    setS({ users, res, pub, orders, revenue: paid.docs.reduce((t, d) => t + d.data().total, 0) }); })().catch(() => setS({})); }, []);
  if (!s) return <p>Loading…</p>;
  const stats: [string, any][] = [["Users", s.users], ["Resources", s.res], ["Published", s.pub], ["Paid orders", s.orders], ["Revenue (latest 200 orders, USD-equivalent minor units)", s.revenue != null ? money(s.revenue) : "-"]];
  return (<div><h1 className="text-2xl font-bold">Overview</h1><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">{stats.map(([l, v]) => <div key={l} className="rounded border p-3"><p className="text-xs text-slate-500">{l}</p><p className="text-xl font-bold">{v ?? "-"}</p></div>)}</div>
    <h2 className="mb-2 mt-6 font-bold">Recent purchases</h2><ul className="divide-y rounded border">{recent.map((o) => <li key={o.id} className="flex justify-between p-3 text-sm"><span>{o.id}</span><b>{money(o.total, o.currency)}</b></li>)}{!recent.length && <li className="p-3 text-sm text-slate-500">None yet.</li>}</ul></div>);
}
