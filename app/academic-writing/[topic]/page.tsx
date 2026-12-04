import { where } from "firebase/firestore";
import { notFound } from "next/navigation";
import { Crumbs, Items } from "@/components/Grid";
import { listResources, TOPICS } from "@/lib/server-data";
const find = (s: string) => TOPICS.find((t) => t[0] === s);
export function generateMetadata({ params }: { params: { topic: string } }) { const t = find(params.topic); return t ? { title: `${t[1]} – academic writing`, description: `${t[1]} resources, guides and examples for students.` } : {}; }
export default async function Page({ params }: { params: { topic: string } }) {
  const t = find(params.topic); if (!t) notFound();
  const items = await listResources([where("keywords", "array-contains", t[2])]);
  return (<div className="mx-auto max-w-7xl px-4"><Crumbs items={[["Home", "/"], ["Academic writing", "/academic-writing"], [t[1]]]} /><h1 className="text-3xl font-extrabold">{t[1]}</h1>
    <div className="mt-5"><Items items={items} empty={`No ${t[1].toLowerCase()} resources published yet.`} /></div></div>);
}
