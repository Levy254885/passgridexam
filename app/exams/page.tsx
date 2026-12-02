import { where } from "firebase/firestore";
import { Crumbs, Items, Tiles } from "@/components/Grid";
import { listResources, names, slugify } from "@/lib/server-data";
export const metadata = { title: "Examination resources", description: "Past papers, questions, model answers and revision resources by examination board." };
export default async function Page() {
  const [boards, items] = await Promise.all([names("examinationBoards"), listResources([where("resourceType", "==", "Exam paper")], 8)]);
  return (<div className="mx-auto max-w-7xl px-4"><Crumbs items={[["Home", "/"], ["Exams"]]} /><h1 className="text-3xl font-extrabold">Examination resources</h1>
    <p className="mt-2 max-w-2xl text-slate-600">Practice questions, model answers and revision material, organised by examination board.</p>
    <h2 className="mb-3 mt-6 font-bold">Examination boards</h2><Tiles tiles={boards.map((b) => [b, `/exams/${slugify(b)}`])} />
    <h2 className="mb-3 mt-8 font-bold">Latest exam resources</h2><Items items={items} empty="No exam resources published yet." /></div>);
}
