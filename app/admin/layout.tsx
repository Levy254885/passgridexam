"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => { if (!auth) { setOk(false); return; }
    return onAuthStateChanged(auth, async (u) => { if (!u) { location.href = "/login?next=/admin"; return; }
      try { setOk(!!(await u.getIdTokenResult(true)).claims.admin); } catch { setOk(false); } }); }, []);
  if (ok === null) return <p className="mx-auto max-w-6xl px-4">Checking access…</p>;
  if (!ok) return <p role="alert" className="mx-auto max-w-6xl px-4">You do not have admin access (or Firebase is not configured).</p>;
  return (<div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-[180px_1fr]"><nav className="flex min-w-0 gap-1 overflow-x-auto whitespace-nowrap text-sm md:flex-col">
    {[["/admin", "Overview"], ["/admin/resources", "Resources"], ["/admin/orders", "Orders"], ["/admin/users", "Users"], ["/admin/content", "Content"]].map(([h, l]) => <Link key={h} href={h} className="rounded px-3 py-2 hover:bg-sky-50">{l}</Link>)}</nav><section className="min-w-0">{children}</section></div>);
}
