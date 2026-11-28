import { collection, getDocs, query, where } from "firebase/firestore";
import { db, SITE } from "@/lib/firebase";
export const revalidate = 3600;
export default async function sitemap() {
  const base = [{ url: SITE }, { url: `${SITE}/resources` }];
  try { const s = await getDocs(query(collection(db, "resources"), where("status", "==", "published")));
    return [...base, ...s.docs.map((d) => ({ url: `${SITE}/resources/${d.data().subjectId}/${d.data().slug}`, lastModified: d.data().updatedAt?.toDate?.() }))]; } catch { return base; }
}
