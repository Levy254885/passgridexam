import { where } from "firebase/firestore";
import { Crumbs, Items, Tiles } from "@/components/Grid";
import { listResources, TOPICS } from "@/lib/server-data";
export const metadata = { title: "Academic writing resources", description: "Essay guides, research paper examples, coursework help, referencing and literature review resources." };
export default async function Page() {
  const items = await listResources([where("resourceType", "==", "Academic writing")], 8);
  return (<div className="mx-auto max-w-7xl px-4"><Crumbs items={[["Home", "/"], ["Academic writing"]]} /><h1 className="text-3xl font-extrabold">Academic writing resources</h1>
    <p className="mt-2 max-w-2xl text-slate-600">Guides and worked examples to help you plan, write and reference academic work.</p>
    <h2 className="mb-3 mt-6 font-bold">Browse by topic</h2><Tiles tiles={TOPICS.map(([s, l]) => [l, `/academic-writing/${s}`])} />
    <h2 className="mb-3 mt-8 font-bold">Latest writing resources</h2><Items items={items} empty="No writing resources published yet." /></div>);
}
