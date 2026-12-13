"use client";
import { useEffect, useState } from "react";
import { collection, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { api } from "@/lib/api";
import { db } from "@/lib/firebase";
const blank: any = { title: "", slug: "", description: "", subjectId: "", academicLevel: "Undergraduate", resourceType: "Academic writing", examinationBoard: "", year: "", price: 0, currency: "kes", coverImage: "", previewContent: "", keywords: "", status: "draft", seoTitle: "", seoDescription: "" };
export default function Editor({ params }: { params: { id: string } }) {
  const isNew = params.id === "new"; const [id] = useState(() => (isNew ? doc(collection(db, "resources")).id : params.id));
  const [f, setF] = useState<any>(blank); const [msg, setMsg] = useState("");
  useEffect(() => { if (!isNew) getDoc(doc(db, "resources", id)).then((d) => d.exists() && setF({ ...blank, ...d.data(), price: d.data()!.price / 100, keywords: (d.data()!.keywords || []).join(", ") })); }, [id, isNew]);
  const on = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const save = async () => { setMsg("Saving…");
    const clean = (v: string, n: number) => String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, n);
    const g = { ...f, title: clean(f.title, 200), description: clean(f.description, 5000), previewContent: clean(f.previewContent, 10000), seoTitle: clean(f.seoTitle, 70), seoDescription: clean(f.seoDescription, 160) };
    const data = { ...g, price: Math.round(Number(f.price) * 100), year: f.year ? Number(f.year) : null, keywords: Array.from(new Set([...f.keywords.split(",").map((k: string) => k.trim().toLowerCase()), ...`${f.title} ${f.subjectId} ${f.resourceType} ${f.examinationBoard}`.toLowerCase().split(/[^a-z0-9]+/)].filter((k: string) => k.length > 2))).slice(0, 30),
      slug: f.slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), subjectId: f.subjectId.toLowerCase(), updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}), ...(f.status === "published" ? { publishedAt: serverTimestamp() } : {}) };
    try { await setDoc(doc(db, "resources", id), data, { merge: true }); setMsg("Saved."); if (isNew) location.replace(`/admin/resources/${id}`); } catch (e: any) { setMsg(e.message); } };
  const cover = async (file?: File) => { if (!file) return; setMsg("Uploading cover…");
    const s: any = await api("/api/admin/signature", { kind: "cover", resourceId: id }); const fd = new FormData();
    fd.append("file", file); fd.append("api_key", s.apiKey); fd.append("timestamp", s.timestamp); fd.append("folder", s.folder); fd.append("signature", s.signature);
    const r = await (await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: fd })).json();
    if (r.public_id) { setF((p: any) => ({ ...p, coverImage: r.public_id })); setMsg("Cover uploaded (save to keep)."); } else setMsg(r.error?.message || "Upload failed"); };
  const priv = async (file?: File) => { if (!file) return; setMsg("Uploading file…");
    try { const g: any = await api("/api/admin/signature", { kind: "private", resourceId: id }); const fd = new FormData();
      fd.append("file", file); fd.append("api_key", g.apiKey); fd.append("timestamp", g.timestamp); fd.append("folder", g.folder); fd.append("type", "authenticated"); fd.append("signature", g.signature);
      const r = await (await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`, { method: "POST", body: fd })).json();
      if (!r.public_id) { setMsg(r.error?.message || "Upload failed"); return; }
      await api("/api/admin/private-file", { resourceId: id, public_id: r.public_id, resource_type: r.resource_type, format: r.format || "" }); setMsg("Protected file uploaded (private)."); } catch (e: any) { setMsg(e.message); } };
  const inp = "w-full rounded border border-slate-300 px-2 py-1.5 text-sm"; const L = ({ k, l, t = "input" }: any) => (<label className="block text-sm">{l}{t === "ta" ? <textarea rows={4} className={inp} value={f[k]} onChange={on(k)} /> : <input className={inp} value={f[k]} onChange={on(k)} />}</label>);
  return (<div className="max-w-2xl space-y-3"><h1 className="text-2xl font-bold">{isNew ? "New" : "Edit"} resource</h1>
    <L k="title" l="Title" /><L k="slug" l="Slug" /><L k="description" l="Description" t="ta" /><L k="subjectId" l="Subject (e.g. biology)" /><L k="academicLevel" l="Academic level" /><L k="resourceType" l="Resource type" />
    <L k="examinationBoard" l="Examination board" /><L k="year" l="Year" /><L k="price" l="Price in KES (e.g. 499)" /><L k="currency" l="Currency (keep kes: M-Pesa works in KES only)" /><L k="keywords" l="Keywords (comma separated)" />
    <L k="previewContent" l="Public preview text (sample only)" t="ta" /><L k="seoTitle" l="SEO title" /><L k="seoDescription" l="Meta description" />
    <label className="block text-sm">Status<select className={inp} value={f.status} onChange={on("status")}><option>draft</option><option>published</option><option>archived</option></select></label>
    <label className="block text-sm">Cover image (Cloudinary){f.coverImage && <span className="ml-2 text-slate-500">{f.coverImage}</span>}<input type="file" accept="image/*" onChange={(e) => cover(e.target.files?.[0])} className={inp} /></label>
    <label className="block text-sm">Protected full file (private storage)<input type="file" onChange={(e) => priv(e.target.files?.[0])} className={inp} /></label>
    <button onClick={save} className="rounded bg-brand px-4 py-2 font-semibold text-white">Save</button><p role="status" className="text-sm">{msg}</p></div>);
}
