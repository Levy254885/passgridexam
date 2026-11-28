"use client";
import { useEffect, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, fns } from "@/lib/firebase";
export default function Users() {
  const [u, setU] = useState<any[]>([]); const [q, setQ] = useState(""); const [msg, setMsg] = useState("");
  useEffect(() => { getDocs(query(collection(db, "users"), limit(200))).then((s) => setU(s.docs.map((d) => ({ id: d.id, ...d.data() })))); }, []);
  const role = async (uid: string, admin: boolean) => { if (!confirm(admin ? "Grant admin?" : "Revoke admin?")) return; await httpsCallable(fns, "setAdminRole")({ uid, admin }); setMsg("Updated. The user must sign in again."); };
  return (<div><h1 className="text-2xl font-bold">Users</h1><input placeholder="Search email…" value={q} onChange={(e) => setQ(e.target.value)} className="my-3 w-full rounded border px-2 py-1.5 text-sm" /><p role="status" className="text-sm">{msg}</p>
    <ul className="divide-y rounded border">{u.filter((x) => (x.email || "").toLowerCase().includes(q.toLowerCase())).map((x) => <li key={x.id} className="flex items-center justify-between gap-2 p-3 text-sm"><span className="break-all">{x.email}</span>
      <span className="flex gap-3"><button onClick={() => role(x.id, true)} className="text-brand">Make admin</button><button onClick={() => role(x.id, false)} className="text-red-600">Revoke</button></span></li>)}</ul></div>);
}
