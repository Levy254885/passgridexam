// PREVIEW-ONLY in-memory stand-in for firebase/firestore (sample data, no network). Enabled by PREVIEW=1.
const R = (id: string, title: string, subj: string, lvl: string, type: string, price: number, kw: string[], board = "", st = "published") => ({ id, title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, ""), subjectId: subj, academicLevel: lvl, resourceType: type, examinationBoard: board, price, currency: "usd", keywords: kw, status: st,
  description: `${title}. Demonstration resource for preview purposes, not an official examination paper.\nIncludes structured notes, worked examples and practice questions.`,
  previewContent: "Sample extract\n\n1. Define osmosis and explain its role in plant cells.\n2. Describe how enzyme activity changes with temperature.\n3. Outline the stages of mitosis and why each matters.\n\n(Remaining questions and the full marking scheme unlock after purchase.)", seoTitle: title, seoDescription: "Demonstration resource", publishedAt: 5, createdAt: 5, updatedAt: 5 });
const D: Record<string, any[]> = {
  resources: [R("r1", "A-Level Biology Revision Questions (Sample)", "biology", "A-Level", "Exam paper", 499, ["biology", "revision"], "Cambridge"), R("r2", "Academic Referencing Guide: APA 7 and Harvard", "writing", "Undergraduate", "Academic writing", 799, ["referencing", "apa"]),
    R("r3", "Research Paper Structure and Examples", "writing", "Postgraduate", "Academic writing", 999, ["research", "paper"]), R("r4", "Mathematics Examination Practice, Paper 1", "mathematics", "High school", "Exam paper", 599, ["mathematics", "practice"], "IB"),
    R("r5", "Essay Writing Fundamentals", "writing", "High school", "Academic writing", 399, ["essay"]), R("r6", "Introduction to Academic Research", "research", "Undergraduate", "Study notes", 699, ["research"]),
    R("r7", "Chemistry Model Answers (Draft)", "chemistry", "A-Level", "Model answers", 549, ["chemistry"], "AQA", "draft"), R("r8", "Literature Review Walkthrough", "writing", "Postgraduate", "Academic writing", 899, ["literature", "review"])],
  users: [{ id: "u1", email: "amina@student.example" }, { id: "u2", email: "jonas@student.example" }, { id: "demo", email: "demo@student.example" }],
  orders: [{ id: "ord_8F2K1", uid: "u1", status: "paid", total: 1298, currency: "usd", resourceIds: ["r1", "r2"], paymentIntent: "pi_3Qexample01", paidAt: 9, createdAt: 9 }, { id: "ord_7C9D4", uid: "u2", status: "paid", total: 999, currency: "usd", resourceIds: ["r3"], paymentIntent: "pi_3Qexample02", paidAt: 8, createdAt: 8 }, { id: "ord_6B1A0", uid: "u2", status: "pending", total: 399, currency: "usd", resourceIds: ["r5"], createdAt: 7 }],
  purchases: [{ id: "demo_r1", uid: "demo", resourceId: "r1" }, { id: "demo_r3", uid: "demo", resourceId: "r3" }],
};
const wrap = (x: any) => ({ id: x.id, data: () => x, exists: () => true });
export const getFirestore = () => ({});
export const collection = (_: any, n: string) => ({ __c: n });
export const doc = (a: any, ...p: string[]) => (a.__c && !p.length ? { __c: a.__c, id: "newid" } : { __c: p[0], id: p[1] });
export const where = (f: string, op: string, v: any) => ({ t: "w", f, op, v });
export const orderBy = (f: string, d = "asc") => ({ t: "o", f, d });
export const limit = (n: number) => ({ t: "l", n });
export const query = (c: any, ...cons: any[]) => ({ __c: c.__c, cons });
export const serverTimestamp = () => 0;
export const setDoc = async () => {}; export const deleteDoc = async () => {}; export const updateDoc = async () => {};
const run = (q: any) => { let r = [...(D[q.__c] || [])]; for (const c of q.cons || []) {
  if (c.t === "w") r = r.filter((x) => (c.op === "==" ? x[c.f] === c.v : c.op === "array-contains" ? (x[c.f] || []).includes(c.v) : c.op === "array-contains-any" ? (x[c.f] || []).some((k: string) => c.v.includes(k)) : true));
  if (c.t === "o") r.sort((a, b) => ((b[c.f] ?? 0) - (a[c.f] ?? 0)) * (c.d === "desc" ? 1 : -1));
  if (c.t === "l") r = r.slice(0, c.n); } return r; };
export const getDocs = async (q: any) => { const r = run(q.cons ? q : { ...q, cons: [] }).map(wrap); return { docs: r, empty: !r.length }; };
export const getDoc = async (ref: any) => { const x = (D[ref.__c] || []).find((y) => y.id === ref.id); return x ? wrap(x) : { exists: () => false, data: () => undefined, id: ref.id }; };
export const getCountFromServer = async (q: any) => ({ data: () => ({ count: run(q.cons ? q : { ...q, cons: [] }).length }) });
export type QueryConstraint = any;
