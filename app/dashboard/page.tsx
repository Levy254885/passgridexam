"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { auth, db, fns, Resource } from "@/lib/firebase";
export default function Dash() {
  const [ready, setReady] = useState(false); const [email, setEmail] = useState(""); const [items, setItems] = useState<Resource[]>([]);
  useEffect(() => onAuthStateChanged(auth, async (u) => { if (!u) { location.href = "/login?next=/dashboard"; return; } setEmail(u.email || "");
    const p = await getDocs(query(collection(db, "purchases"), where("uid", "==", u.uid)));
    const rs = await Promise.all(p.docs.map((d) => getDoc(doc(db, "resources", d.data().resourceId))));
    setItems(rs.filter((r) => r.exists()).map((r) => ({ id: r.id, ...r.data() } as Resource))); setReady(true); }), []);
  const dl = async (id: string) => { const r: any = await httpsCallable(fns, "getDownloadUrl")({ resourceId: id }); window.open(r.data.url, "_blank"); };
  if (!ready) return <p>Loading…</p>;
  return (<div><div className="flex items-center justify-between"><h1 className="text-2xl font-bold">My library</h1><button onClick={() => signOut(auth).then(() => (location.href = "/"))} className="text-sm text-brand">Log out ({email})</button></div>
    {!items.length ? <p className="mt-4 text-slate-500">No purchases yet.</p> : <ul className="mt-4 divide-y rounded border">{items.map((i) => <li key={i.id} className="flex items-center justify-between p-3"><span>{i.title}</span>
      <button onClick={() => dl(i.id)} className="rounded bg-brand px-3 py-1.5 text-sm text-white">Download</button></li>)}</ul>}</div>);
}
