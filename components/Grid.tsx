import Link from "next/link";
import { Resource } from "@/lib/firebase";
import Card from "./Card";
export const Crumbs = ({ items }: { items: [string, string?][] }) => (<nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">{items.map(([l, h], i) => <span key={l}>{i > 0 && " / "}{h ? <Link href={h} className="hover:underline">{l}</Link> : l}</span>)}</nav>);
export const Tiles = ({ tiles }: { tiles: [string, string][] }) => (<ul className="grid grid-cols-2 gap-3 md:grid-cols-4">{tiles.map(([l, h]) => <li key={h}><Link href={h} className="block rounded border p-4 font-semibold hover:border-sky-600 hover:text-sky-700">{l}</Link></li>)}</ul>);
export const Items = ({ items, empty }: { items: Resource[]; empty: string }) => items.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map((r) => <Card key={r.id} r={r} />)}</div> : <p className="rounded border border-dashed p-6 text-slate-500">{empty}</p>;
