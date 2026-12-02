"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { Heart } from "lucide-react";
import { auth, db } from "@/lib/firebase";
export default function SaveButton({ id }: { id: string }) {
  const [on, setOn] = useState(false); const [uid, setUid] = useState("");
  useEffect(() => (auth ? onAuthStateChanged(auth, async (u) => { if (!u) return; setUid(u.uid); try { setOn((await getDoc(doc(db, "saved", `${u.uid}_${id}`))).exists()); } catch {} }) : undefined), [id]);
  const toggle = async () => { if (!uid) { location.href = `/login?next=${encodeURIComponent(location.pathname)}`; return; }
    const ref = doc(db, "saved", `${uid}_${id}`); try { on ? await deleteDoc(ref) : await setDoc(ref, { uid, resourceId: id, createdAt: Date.now() }); setOn(!on); } catch {} };
  return <button type="button" onClick={toggle} aria-pressed={on} className="mt-2 flex w-full items-center justify-center gap-2 rounded border py-2 text-sm hover:border-pink-500"><Heart className={`h-4 w-4 ${on ? "fill-pink-500 text-pink-500" : ""}`} />{on ? "Saved" : "Save for later"}</button>;
}
