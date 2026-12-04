"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db, money } from "@/lib/firebase";
export default function Orders() {
  const [o, setO] = useState<any[]>([]); const [q, setQ] = useState(""); const [st, setSt] = useState("");
  useEffect(() => { getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(100))).then((s) => setO(s.docs.map((d) => ({ id: d.id, ...d.data() })))); }, []);
  const rows = o.filter((x) => (!st || x.status === st) && JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
  return (<div><h1 className="text-2xl font-bold">Orders</h1><div className="my-3 flex gap-2"><input placeholder="Search id, user, payment ref…" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 rounded border px-2 py-1.5 text-sm" />
    <select value={st} onChange={(e) => setSt(e.target.value)} className="rounded border px-2 text-sm"><option value="">All</option><option>pending</option><option>paid</option></select></div>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-2">Order</th><th>Status</th><th>Total</th><th>Items</th><th>Stripe ref</th></tr></thead>
      <tbody>{rows.map((x) => <tr key={x.id} className="border-b"><td className="p-2"><Link href={`/admin/orders/${x.id}`} className="text-sky-700 underline">{x.id}</Link></td><td>{x.status}</td><td>{money(x.total, x.currency)}</td><td>{x.resourceIds?.length}</td><td className="break-all">{x.paymentIntent || "-"}</td></tr>)}</tbody></table></div></div>);
}
