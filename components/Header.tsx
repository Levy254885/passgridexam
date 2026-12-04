"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Atom, Briefcase, Globe, LayoutGrid, PenLine, Search, ShoppingCart, Sigma, Terminal } from "lucide-react";
import { getCart } from "@/lib/cart";
import { auth, img } from "@/lib/firebase";
const subjects = [["All Subjects", "/resources", LayoutGrid], ["Business", "/resources?subject=business", Briefcase], ["Humanities", "/resources?subject=humanities", Globe],
  ["Mathematics", "/resources?subject=mathematics", Sigma], ["Programming", "/resources?subject=programming", Terminal], ["Science", "/resources?subject=science", Atom], ["Writing", "/resources?subject=writing", PenLine]] as const;
export default function Header({ settings }: { settings?: any }) {
  const links: [string, string][] = settings?.navLinks?.length ? settings.navLinks.map((x: any) => [x.label, x.href]) : [["Academic Writing", "/academic-writing"], ["Exams", "/exams"]];
  const [n, setN] = useState(0); const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { const f = () => setN(getCart().length); f(); window.addEventListener("pg_cart", f);
    const off = auth ? onAuthStateChanged(auth, (u) => setSignedIn(!!u)) : () => {};
    return () => { window.removeEventListener("pg_cart", f); off(); }; }, []);
  return (<header className="sticky top-0 z-20 border-b bg-white">
    <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <Link href="/" className="text-2xl font-extrabold tracking-tight text-sky-600">{settings?.logo ? <img src={img(settings.logo, 240)} alt="PassGridExam" className="h-9 w-auto" /> : <>PassGrid<span className="text-pink-500">Exam</span></>}</Link>
      <form action="/resources" role="search" className="order-last flex w-full overflow-hidden rounded border border-slate-300 bg-slate-50 md:order-none md:max-w-md md:flex-1">
        <label htmlFor="q" className="sr-only">Search study resources</label>
        <input id="q" name="q" placeholder="Search study resources" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none" />
        <button aria-label="Search" className="border-l border-slate-300 bg-white px-3 text-sky-500"><Search className="h-5 w-5" /></button></form>
      <nav className="ml-auto flex items-center gap-4 text-sm md:gap-6">
        {links.map(([l, h]) => <Link key={h} href={h} className="hidden lg:block">{l}</Link>)}
        {signedIn ? <Link href="/dashboard" className="font-medium">My Library</Link> : <><Link href="/login">Login</Link>
          <Link href="/login?mode=signup" className="rounded-full bg-pink-500 px-5 py-2.5 font-semibold text-white hover:bg-pink-600">Sign Up</Link></>}
        <Link href="/cart" aria-label="Cart" className="relative"><ShoppingCart className="h-5 w-5" />{n > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-pink-500 px-1.5 text-[10px] text-white">{n}</span>}</Link></nav></div>
    <nav aria-label="Subjects" className="border-t"><ul className="mx-auto flex max-w-7xl gap-6 overflow-x-auto whitespace-nowrap px-4 py-2.5 text-sm md:justify-between">
      {subjects.map(([l, h, I]) => <li key={l}><Link href={h} className="flex items-center gap-2 hover:text-sky-600"><I className="h-5 w-5 text-sky-600" />{l}</Link></li>)}</ul></nav></header>);
}
