"use client";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import { DEFAULTS } from "./defaults";
export function useTaxonomy(name: string) {
  const [v, setV] = useState<string[]>(DEFAULTS[name] || []);
  useEffect(() => { getDocs(collection(db, name)).then((s) => { const n = s.docs.map((d) => d.data().name).filter(Boolean); if (n.length) setV(n); }).catch(() => {}); }, [name]);
  return v;
}
