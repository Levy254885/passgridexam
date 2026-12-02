export default function Legal({ title, items }: { title: string; items: [string, string][] }) {
  return (<div className="mx-auto max-w-3xl px-4"><h1 className="text-3xl font-extrabold">{title}</h1><p className="mt-1 text-xs text-slate-500">Last updated 1 December 2026. Template text: have a lawyer review it for your jurisdiction before launch.</p>
    {items.map(([h, t]) => <section key={h} className="mt-6"><h2 className="font-bold">{h}</h2><p className="mt-1 text-slate-700">{t}</p></section>)}
    <p className="mt-8 text-sm">Questions: <a className="text-sky-700" href="mailto:topliveexams@gmail.com">topliveexams@gmail.com</a> · <a className="text-sky-700" href="tel:+14245883304">+1 (424) 588-3304</a></p></div>);
}
