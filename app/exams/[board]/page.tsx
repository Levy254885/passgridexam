import { where } from "firebase/firestore";
import { notFound } from "next/navigation";
import { Crumbs, Items } from "@/components/Grid";
import { listResources, names, slugify } from "@/lib/server-data";
export async function generateMetadata({ params }: { params: { board: string } }) { const b = (await names("examinationBoards")).find((x) => slugify(x) === params.board); return b ? { title: `${b} exam resources`, description: `${b} past papers, questions and model answers.` } : {}; }
export default async function Page({ params }: { params: { board: string } }) {
  const b = (await names("examinationBoards")).find((x) => slugify(x) === params.board); if (!b) notFound();
  const items = (await listResources([where("examinationBoard", "==", b)], 48)).sort((x: any, y: any) => (y.year || 0) - (x.year || 0));
  const years = Array.from(new Set(items.map((i: any) => i.year).filter(Boolean)));
  return (<div className="mx-auto max-w-7xl px-4"><Crumbs items={[["Home", "/"], ["Exams", "/exams"], [b]]} /><h1 className="text-3xl font-extrabold">{b} resources</h1>
    {years.length > 0 && <p className="mt-2 text-sm text-slate-600">Years covered: {years.join(", ")}</p>}
    <div className="mt-5"><Items items={items} empty={`No ${b} resources published yet.`} /></div></div>);
}
