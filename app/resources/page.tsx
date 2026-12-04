"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { collection, getDocs, limit, query, where, QueryConstraint } from "firebase/firestore";
import { db, Resource } from "@/lib/firebase";
import { useTaxonomy } from "@/lib/taxonomy";
import Card from "@/components/Card";
const STEP = 24;
const ts = (x: any) => x.publishedAt?.seconds ?? x.publishedAt ?? 0;
function List() {
  const sp = useSearchParams(); const q = (sp.get("q") || "").toLowerCase();
  const [subject, setSubject] = useState(sp.get("subject") || ""); const [type, setType] = useState(sp.get("type") || ""); const [level, setLevel] = useState(""); const [board, setBoard] = useState("");
  const [sort, setSort] = useState("new"); const [max, setMax] = useState(STEP);
  const subjects = useTaxonomy("subjects"), levels = useTaxonomy("academicLevels"), boards = useTaxonomy("examinationBoards"), types = useTaxonomy("categories");
  const [items, setItems] = useState<Resource[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { setMax(STEP); }, [q, subject, type, level, board]);
  useEffect(() => { setLoading(true);
    const tokens = Array.from(new Set(q.split(/[^a-z0-9]+/).filter((t) => t.length > 2))).slice(0, 10);
    const c: QueryConstraint[] = [where("status", "==", "published")];
    if (tokens.length) c.push(where("keywords", "array-contains-any", tokens));
    if (subject) c.push(where("subjectId", "==", subject)); if (type) c.push(where("resourceType", "==", type));
    if (level) c.push(where("academicLevel", "==", level)); if (board) c.push(where("examinationBoard", "==", board));
    getDocs(query(collection(db, "resources"), ...c, limit(max))).then((s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() } as Resource)))).catch(() => setItems([])).finally(() => setLoading(false)); }, [q, subject, type, level, board, max]);
  const shown = [...items].sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : ts(b) - ts(a)));
  const sel = "min-w-0 rounded border border-slate-300 px-2 py-1.5 text-sm";
  const Sel = ({ label, v, set, opts, lower }: any) => (<select aria-label={label} className={sel} value={v} onChange={(e) => set(e.target.value)}><option value="">{label}</option>{opts.map((o: string) => <option key={o} value={lower ? o.toLowerCase() : o}>{o}</option>)}</select>);
  return (<div className="mx-auto max-w-7xl px-4"><h1 className="text-2xl font-bold">{q ? `Results for “${q}”` : subject ? `${subject[0].toUpperCase() + subject.slice(1)} resources` : "All resources"}</h1>
    <div className="my-4 grid grid-cols-2 gap-2 md:flex md:flex-wrap"><Sel label="All subjects" v={subject} set={setSubject} opts={subjects} lower /><Sel label="All types" v={type} set={setType} opts={types} />
      <Sel label="All levels" v={level} set={setLevel} opts={levels} /><Sel label="All exam boards" v={board} set={setBoard} opts={boards} />
      <select aria-label="Sort" className={sel} value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
    {loading ? <p>Loading…</p> : shown.length ? <><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{shown.map((r) => <Card key={r.id} r={r} />)}</div>
      {items.length >= max && <button onClick={() => setMax(max + STEP)} className="mx-auto mt-6 block rounded border px-6 py-2 text-sm font-semibold hover:border-sky-600">Load more</button>}</> : <p className="text-slate-500">No matching resources.</p>}</div>);
}
export default function Page() { return <Suspense fallback={<p className="px-4">Loading…</p>}><List /></Suspense>; }
