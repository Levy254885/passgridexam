"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { auth, db, fns, money, Resource } from "@/lib/firebase";
export default function Dash() {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading"); const [err, setErr] = useState("");
  const [email, setEmail] = useState(""); const [items, setItems] = useState<Resource[]>([]); const [orders, setOrders] = useState<any[]>([]); const [paid, setPaid] = useState(false);
  useEffect(() => { setPaid(new URLSearchParams(location.search).has("order"));
    if (!auth) { setErr("Firebase is not configured on this site."); setState("error"); return; }
    return onAuthStateChanged(auth, async (u) => { if (!u) { location.href = "/login?next=/dashboard"; return; } setEmail(u.email || "");
      try { const p = await getDocs(query(collection(db, "purchases"), where("uid", "==", u.uid)));
        const rs = await Promise.all(p.docs.map((d) => getDoc(doc(db, "resources", d.data().resourceId))));
        setItems(rs.filter((r) => r.exists()).map((r) => ({ id: r.id, ...r.data() } as Resource)));
        const o = await getDocs(query(collection(db, "orders"), where("uid", "==", u.uid)));
        setOrders(o.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))); setState("ready"); }
      catch (e: any) { setErr(e.message || "Could not load your library."); setState("error"); } }); }, []);
  const dl = async (id: string) => { try { const r: any = await httpsCallable(fns, "getDownloadUrl")({ resourceId: id }); window.open(r.data.url, "_blank"); } catch (e: any) { alert(e.message); } };
  if (state === "loading") return <p className="mx-auto max-w-4xl px-4">Loading…</p>;
  if (state === "error") return <p role="alert" className="mx-auto max-w-4xl px-4 text-red-600">{err}</p>;
  return (<div className="mx-auto max-w-4xl px-4"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold">My library</h1>
    <button onClick={() => signOut(auth).then(() => (location.href = "/"))} className="text-sm text-sky-700">Log out ({email})</button></div>
    {paid && <p role="status" className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800">Thanks! Your purchase appears below once Stripe confirms the payment (usually within seconds). Refresh if it is not there yet.</p>}
    {!items.length ? <p className="mt-4 text-slate-500">No purchases yet.</p> : <ul className="mt-4 divide-y rounded border">{items.map((i) => <li key={i.id} className="flex items-center justify-between p-3"><span>{i.title}</span>
      <button onClick={() => dl(i.id)} className="rounded bg-sky-600 px-3 py-1.5 text-sm text-white">Download</button></li>)}</ul>}
    <h2 className="mb-2 mt-8 text-lg font-bold">Order history</h2>
    {!orders.length ? <p className="text-sm text-slate-500">No orders yet.</p> : <ul className="divide-y rounded border text-sm">{orders.map((o) => <li key={o.id} className="flex justify-between p-3"><span>{o.id} · {o.status}</span><b>{money(o.total, o.currency)}</b></li>)}</ul>}</div>);
}
