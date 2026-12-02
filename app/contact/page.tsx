import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
export const metadata: Metadata = { title: "Contact support", description: "Call or email PassGridExam support." };
export default function Contact() {
  return (<div className="mx-auto max-w-2xl px-4"><h1 className="text-3xl font-extrabold">Contact support</h1>
    <p className="mt-2 text-slate-600">Questions about a purchase, your library or a resource? Reach us any time.</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      <a href="tel:+14245883304" className="flex items-center gap-3 rounded border p-4 hover:border-sky-600"><Phone className="h-6 w-6 text-sky-600" /><span><b className="block">Call</b>+1 (424) 588-3304</span></a>
      <a href="mailto:topliveexams@gmail.com" className="flex items-center gap-3 rounded border p-4 hover:border-sky-600"><Mail className="h-6 w-6 text-sky-600" /><span className="min-w-0"><b className="block">Email</b><span className="break-all">topliveexams@gmail.com</span></span></a></div></div>);
}
