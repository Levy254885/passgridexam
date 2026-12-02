"use client";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { auth, db, fns, money, Resource } from "@/lib/firebase";
import { getCart, setCart } from "@/lib/cart";
export default function Cart() {
  const [items, setItems] = useState<Resource[]>([]); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const load = async () => { const ds = await Promise.all(getCart().map((id) => getDoc(doc(db, "resources", id)))); setItems(ds.filter((d) => d.exists()).map((d) => ({ id: d.id, ...d.data() } as Resource))); };
  useEffect(() => { load(); if (!auth) return;
    return onAuthStateChanged(auth, async (u) => { if (!u) return; try { const d = await getDoc(doc(db, "carts", u.uid)); setCart(Array.from(new Set([...getCart(), ...(d.data()?.ids || [])]))); load(); } catch {} }); }, []);
  const remove = (id: string) => { setCart(getCart().filter((x) => x !== id)); load(); };
  const checkout = async () => { setErr(""); if (!auth?.currentUser) { location.href = "/login?next=/cart"; return; } setBusy(true);
    try { const r: any = await httpsCallable(fns, "createCheckoutSession")({ resourceIds: items.map((i) => i.id) }); location.href = r.data.url; }
    catch (e: any) { setErr(e.message || "Checkout failed"); setBusy(false); } };
  const total = items.reduce((s, i) => s + i.price, 0);
  return (<div className="mx-auto max-w-2xl px-4"><h1 className="text-2xl font-bold">Your cart</h1>
    {typeof location !== "undefined" && location.search.includes("cancelled") && <p role="status" className="mt-3 rounded bg-amber-50 p-3 text-sm">Payment was cancelled. Your cart is unchanged.</p>}
    {!items.length ? <p className="mt-4 text-slate-500">Your cart is empty.</p> : <>
      <ul className="mt-4 divide-y rounded border">{items.map((i) => <li key={i.id} className="flex items-center justify-between p-3"><span>{i.title}</span>
        <span className="flex items-center gap-4"><b>{money(i.price, i.currency)}</b><button onClick={() => remove(i.id)} className="text-sm text-red-600">Remove</button></span></li>)}</ul>
      <p className="mt-4 text-right text-lg font-bold">Total {money(total, items[0].currency)}</p>
      {err && <p role="alert" className="mt-2 text-sm text-red-600">{err}</p>}
      <button disabled={busy} onClick={checkout} className="mt-3 w-full rounded bg-brand px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Redirecting to Stripe…" : "Pay securely with card"}</button></>}</div>);
}
