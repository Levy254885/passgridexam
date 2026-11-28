"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, ShoppingCart, User } from "lucide-react";
import { getCart } from "@/lib/cart";
export default function Header() {
  const [n, setN] = useState(0);
  useEffect(() => { const f = () => setN(getCart().length); f(); window.addEventListener("pg_cart", f); return () => window.removeEventListener("pg_cart", f); }, []);
  return (<header className="sticky top-0 z-10 border-b bg-white"><div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
    <Link href="/" className="text-lg font-extrabold text-brand">PassGrid<span className="text-slate-900">Exam</span></Link>
    <form action="/resources" className="relative flex-1" role="search"><label htmlFor="q" className="sr-only">Search resources</label>
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input id="q" name="q" placeholder="Search guides, past papers, notes…" className="w-full rounded-full border border-slate-300 py-2 pl-9 pr-3 text-sm" /></form>
    <nav className="flex items-center gap-4 text-sm"><Link href="/resources?type=Academic+writing" className="hidden md:block">Academic writing</Link>
      <Link href="/resources?type=Exam+paper" className="hidden md:block">Exams</Link>
      <Link href="/dashboard" aria-label="Account"><User className="h-5 w-5" /></Link>
      <Link href="/cart" aria-label="Cart" className="relative"><ShoppingCart className="h-5 w-5" />{n > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-brand px-1.5 text-[10px] text-white">{n}</span>}</Link></nav></div></header>);
}
