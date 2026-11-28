"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => onAuthStateChanged(auth, async (u) => { if (!u) { location.href = "/login?next=/admin"; return; }
    setOk(!!(await u.getIdTokenResult(true)).claims.admin); }), []);
  if (ok === null) return <p>Checking access…</p>;
  if (!ok) return <p role="alert">You do not have admin access.</p>;
  return (<div className="grid gap-6 md:grid-cols-[180px_1fr]"><nav className="flex gap-3 text-sm md:flex-col">
    {[["/admin", "Overview"], ["/admin/resources", "Resources"], ["/admin/orders", "Orders"], ["/admin/users", "Users"]].map(([h, l]) => <Link key={h} href={h} className="rounded px-3 py-2 hover:bg-brand-soft">{l}</Link>)}</nav><section className="min-w-0">{children}</section></div>);
}
