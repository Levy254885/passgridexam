"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, sendEmailVerification, sendPasswordResetEmail, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { api } from "@/lib/api";
import { auth, db, money, Resource } from "@/lib/firebase";
export default function Dash() {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading"); const [err, setErr] = useState("");
  const [email, setEmail] = useState(""); const [verified, setVerified] = useState(true); const [note, setNote] = useState(""); const [items, setItems] = useState<Resource[]>([]); const [orders, setOrders] = useState<any[]>([]); const [paid, setPaid] = useState(false); const [saved, setSaved] = useState<Resource[]>([]);
  useEffect(() => { setPaid(new URLSearchParams(location.search).has("order"));
    if (!auth) { setErr("Firebase is not configured on this site."); setState("error"); return; }
    return onAuthStateChanged(auth, async (u) => { if (!u) { location.href = "/login?next=/dashboard"; return; } setEmail(u.email || ""); setVerified(u.emailVerified);
      try { const oid = new URLSearchParams(location.search).get("order"); if (oid) { try { await api("/api/paystack/verify", { orderId: oid }); } catch {} }
        const p = await getDocs(query(collection(db, "purchases"), where("uid", "==", u.uid)));
        const rs = await Promise.all(p.docs.map((d) => getDoc(doc(db, "resources", d.data().resourceId))));
        setItems(rs.filter((r) => r.exists()).map((r) => ({ id: r.id, ...r.data() } as Resource)));
        const o = await getDocs(query(collection(db, "orders"), where("uid", "==", u.uid)));
        setOrders(o.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))); const sv = await getDocs(query(collection(db, "saved"), where("uid", "==", u.uid))); const sr = await Promise.all(sv.docs.map((d) => getDoc(doc(db, "resources", d.data().resourceId)))); setSaved(sr.filter((r) => r.exists()).map((r) => ({ id: r.id, ...r.data() } as Resource))); setState("ready"); }
      catch (e: any) { setErr(e.message || "Could not load your library."); setState("error"); } }); }, []);
  const dl = async (id: string) => { try { const r: any = await api("/api/download", { resourceId: id }); window.open(r.url, "_blank"); } catch (e: any) { alert(e.message); } };
  if (state === "loading") return <p className="mx-auto max-w-4xl px-4">Loading…</p>;
  if (state === "error") return <p role="alert" className="mx-auto max-w-4xl px-4 text-red-600">{err}</p>;
  return (<div className="mx-auto max-w-4xl px-4"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold">My library</h1>
    <button onClick={() => signOut(auth).then(() => (location.href = "/"))} className="text-sm text-sky-700">Log out ({email})</button></div>
    <div className="mt-3 rounded border p-3 text-sm"><p><b>Account:</b> {email} {verified ? "(email verified)" : "(email not verified)"}</p>
      <div className="mt-2 flex flex-wrap gap-4 text-sky-700">{!verified && <button onClick={() => sendEmailVerification(auth.currentUser!).then(() => setNote("Verification email sent."))}>Send verification email</button>}
        <button onClick={() => sendPasswordResetEmail(auth, email).then(() => setNote("Password reset email sent."))}>Change password</button></div>{note && <p role="status" className="mt-2 text-green-700">{note}</p>}</div>
    {paid && <p role="status" className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800">Thanks! Your purchase appears below once Paystack confirms the payment (usually within seconds). Refresh if it is not there yet.</p>}
    {!items.length ? <p className="mt-4 text-slate-500">No purchases yet.</p> : <ul className="mt-4 divide-y rounded border">{items.map((i) => <li key={i.id} className="flex items-center justify-between p-3"><span>{i.title}</span>
      <button onClick={() => dl(i.id)} className="rounded bg-sky-600 px-3 py-1.5 text-sm text-white">Download</button></li>)}</ul>}
    <h2 className="mb-2 mt-8 text-lg font-bold">Saved resources</h2>{!saved.length ? <p className="text-sm text-slate-500">Nothing saved yet.</p> : <ul className="divide-y rounded border text-sm">{saved.map((r) => <li key={r.id} className="p-3"><a className="text-sky-700" href={`/resources/${r.subjectId}/${r.slug}`}>{r.title}</a></li>)}</ul>}
    <h2 className="mb-2 mt-8 text-lg font-bold">Order history</h2>
    {!orders.length ? <p className="text-sm text-slate-500">No orders yet.</p> : <ul className="divide-y rounded border text-sm">{orders.map((o) => <li key={o.id} className="flex justify-between p-3"><span>{o.id} · {o.status}</span><b>{money(o.total, o.currency)}</b></li>)}</ul>}</div>);
}
