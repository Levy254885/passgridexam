"use client";
import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, fns } from "@/lib/firebase";
const SECTIONS: [string, string][] = [["subjects", "Subjects"], ["academicLevels", "Academic levels"], ["examinationBoards", "Examination boards"], ["categories", "Resource types"]];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function Section({ col, label }: { col: string; label: string }) {
  const [list, setList] = useState<{ id: string; name: string }[]>([]); const [v, setV] = useState("");
  const load = () => getDocs(collection(db, col)).then((s) => setList(s.docs.map((d) => ({ id: d.id, name: d.data().name })))).catch(() => {});
  useEffect(() => { load(); }, []);
  const add = async () => { if (!v.trim()) return; await setDoc(doc(db, col, slug(v)), { name: v.trim() }); setV(""); load(); };
  const del = async (id: string) => { await deleteDoc(doc(db, col, id)); load(); };
  return (<div className="rounded border p-3"><h2 className="font-bold">{label}</h2>
    <p className="text-xs text-slate-500">Until you add any, built-in defaults are shown to visitors.</p>
    <ul className="my-2 flex flex-wrap gap-2">{list.map((i) => <li key={i.id} className="flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-sm">{i.name}<button aria-label={`Remove ${i.name}`} onClick={() => del(i.id)} className="text-red-600">×</button></li>)}</ul>
    <div className="flex gap-2"><input value={v} onChange={(e) => setV(e.target.value)} placeholder={`Add to ${label.toLowerCase()}`} className="min-w-0 flex-1 rounded border px-2 py-1.5 text-sm" /><button onClick={add} className="rounded bg-sky-600 px-3 text-sm text-white">Add</button></div></div>);
}
export default function Content() {
  const [s, setS] = useState({ heroTitle: "", heroSubtitle: "", logo: "", navText: "", promoText: "", promoHref: "", promoOn: false }); const [msg, setMsg] = useState("");
  useEffect(() => { getDoc(doc(db, "siteSettings", "main")).then((d) => { if (!d.exists()) return; const x: any = d.data();
    setS({ heroTitle: x.heroTitle || "", heroSubtitle: x.heroSubtitle || "", logo: x.logo || "", navText: (x.navLinks || []).map((n: any) => `${n.label} | ${n.href}`).join("\n"), promoText: x.promo?.text || "", promoHref: x.promo?.href || "", promoOn: !!x.promo?.enabled }); }).catch(() => {}); }, []);
  const okHref = (h: string) => (h.startsWith("/") && !h.startsWith("//")) || h.startsWith("https://");
  const save = async () => { const navLinks = s.navText.split("\n").map((l) => l.split("|").map((p) => p.trim())).filter((p) => p[0] && p[1] && okHref(p[1])).slice(0, 8).map((p) => ({ label: p[0].slice(0, 30), href: p[1] }));
    try { await setDoc(doc(db, "siteSettings", "main"), { heroTitle: s.heroTitle.slice(0, 120), heroSubtitle: s.heroSubtitle.slice(0, 240), logo: s.logo.trim(), navLinks, promo: { text: s.promoText.slice(0, 160), href: okHref(s.promoHref) ? s.promoHref : "", enabled: s.promoOn } }, { merge: true }); setMsg("Saved. Refresh the site to see it."); } catch (e: any) { setMsg(e.message); } };
  const upLogo = async (file?: File) => { if (!file) return; setMsg("Uploading logo…"); const g: any = (await httpsCallable(fns, "cloudinarySignature")({ kind: "branding" })).data; const fd = new FormData();
    fd.append("file", file); fd.append("api_key", g.apiKey); fd.append("timestamp", g.timestamp); fd.append("folder", g.folder); fd.append("signature", g.signature);
    const r = await (await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: fd })).json();
    if (r.public_id) { setS((p) => ({ ...p, logo: r.public_id })); setMsg("Logo uploaded. Press Save."); } else setMsg(r.error?.message || "Upload failed"); };
  const inp = "mt-1 w-full rounded border px-2 py-1.5 text-sm"; const box = "rounded border p-3";
  return (<div className="max-w-2xl space-y-4"><h1 className="text-2xl font-bold">Website content</h1>
    <div className={box}><h2 className="font-bold">Homepage hero</h2>
      <label className="mt-2 block text-sm">Headline<input className={inp} value={s.heroTitle} placeholder="24/7 Study Resources" onChange={(e) => setS({ ...s, heroTitle: e.target.value })} /></label>
      <label className="mt-2 block text-sm">Subtitle<input className={inp} value={s.heroSubtitle} onChange={(e) => setS({ ...s, heroSubtitle: e.target.value })} /></label></div>
    <div className={box}><h2 className="font-bold">Logo</h2><p className="text-xs text-slate-500">Leave empty to use the text logo.</p>
      <input className={inp} value={s.logo} placeholder="Cloudinary public id" onChange={(e) => setS({ ...s, logo: e.target.value })} /><label className="mt-2 block text-sm">Upload logo<input type="file" accept="image/*" onChange={(e) => upLogo(e.target.files?.[0])} className={inp} /></label></div>
    <div className={box}><h2 className="font-bold">Navigation links</h2><p className="text-xs text-slate-500">One per line: Label | /path (max 8). Empty = defaults.</p>
      <textarea rows={4} className={inp} value={s.navText} onChange={(e) => setS({ ...s, navText: e.target.value })} /></div>
    <div className={box}><h2 className="font-bold">Promotional banner</h2><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.promoOn} onChange={(e) => setS({ ...s, promoOn: e.target.checked })} />Show banner</label>
      <label className="mt-2 block text-sm">Text<input className={inp} value={s.promoText} onChange={(e) => setS({ ...s, promoText: e.target.value })} /></label>
      <label className="mt-2 block text-sm">Link (optional)<input className={inp} value={s.promoHref} placeholder="/resources" onChange={(e) => setS({ ...s, promoHref: e.target.value })} /></label></div>
    <div><button onClick={save} className="rounded bg-sky-600 px-4 py-2 text-sm text-white">Save all</button> <span role="status" className="text-sm">{msg}</span></div>
    {SECTIONS.map(([c, l]) => <Section key={c} col={c} label={l} />)}</div>);
}
