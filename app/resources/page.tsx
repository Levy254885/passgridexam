"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { collection, getDocs, limit, query, where, QueryConstraint } from "firebase/firestore";
import { db, Resource } from "@/lib/firebase";
import Card from "@/components/Card";
function List() {
  const sp = useSearchParams(); const q = (sp.get("q") || "").toLowerCase().trim().split(/\s+/)[0] || "";
  const subject = sp.get("subject") || "";
  const [type, setType] = useState(sp.get("type") || ""); const [level, setLevel] = useState("");
  const [items, setItems] = useState<Resource[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { setLoading(true);
    const c: QueryConstraint[] = [where("status", "==", "published")];
    if (q) c.push(where("keywords", "array-contains", q)); if (subject) c.push(where("subjectId", "==", subject)); if (type) c.push(where("resourceType", "==", type)); if (level) c.push(where("academicLevel", "==", level));
    getDocs(query(collection(db, "resources"), ...c, limit(24))).then((s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() } as Resource)))).catch(() => setItems([])).finally(() => setLoading(false)); }, [q, subject, type, level]);
  const sel = "rounded border border-slate-300 px-2 py-1.5 text-sm";
  return (<div className="mx-auto max-w-7xl px-4"><h1 className="text-2xl font-bold">{q ? `Results for “${q}”` : subject ? `${subject[0].toUpperCase() + subject.slice(1)} resources` : "All resources"}</h1>
    <div className="my-4 flex flex-wrap gap-2"><select aria-label="Resource type" className={sel} value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option>
      {["Academic writing", "Exam paper", "Study notes", "Model answers"].map((t) => <option key={t}>{t}</option>)}</select>
      <select aria-label="Academic level" className={sel} value={level} onChange={(e) => setLevel(e.target.value)}><option value="">All levels</option>
      {["High school", "A-Level", "Undergraduate", "Postgraduate"].map((t) => <option key={t}>{t}</option>)}</select></div>
    {loading ? <p>Loading…</p> : items.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map((r) => <Card key={r.id} r={r} />)}</div> : <p className="text-slate-500">No matching resources.</p>}</div>);
}
export default function Page() { return <Suspense fallback={<p>Loading…</p>}><List /></Suspense>; }
