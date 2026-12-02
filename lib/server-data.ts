import { collection, getDocs, limit, query, where, QueryConstraint } from "firebase/firestore";
import { db, Resource } from "./firebase";
import { DEFAULTS } from "./defaults";
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export async function listResources(c: QueryConstraint[], n = 24): Promise<Resource[]> {
  try { const s = await getDocs(query(collection(db, "resources"), where("status", "==", "published"), ...c, limit(n))); return s.docs.map((d) => ({ id: d.id, ...d.data() } as Resource)); } catch { return []; }
}
export async function names(col: string): Promise<string[]> {
  try { const n = (await getDocs(collection(db, col))).docs.map((d) => d.data().name).filter(Boolean); if (n.length) return n; } catch {}
  return DEFAULTS[col] || [];
}
export const TOPICS = [["essay-writing", "Essay writing", "essay"], ["research-paper-examples", "Research paper examples", "research"], ["coursework", "Coursework", "coursework"],
  ["academic-referencing", "Academic referencing", "referencing"], ["literature-reviews", "Literature reviews", "literature"], ["study-guides", "Study guides", "guide"], ["writing-examples", "Writing examples", "example"]] as const;
