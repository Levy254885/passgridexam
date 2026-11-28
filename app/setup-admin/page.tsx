"use client";
import { useState } from "react";
import { httpsCallable } from "firebase/functions";
import { auth, fns } from "@/lib/firebase";
export default function SetupAdmin() {
  const [msg, setMsg] = useState("");
  const claim = async () => {
    try {
      await auth.authStateReady();
      if (!auth.currentUser) { location.href = "/login?next=/setup-admin"; return; }
      await httpsCallable(fns, "claimFirstAdmin")();
      await auth.currentUser.getIdToken(true);
      location.href = "/admin";
    } catch (e: any) { setMsg(e.message || "Failed"); }
  };
  return (
    <div className="mx-auto max-w-md px-4">
      <h1 className="text-2xl font-bold">Owner setup</h1>
      <p className="mt-2 text-sm text-slate-600">Sign in with the owner email, then press the button.</p>
      <button onClick={claim} className="mt-4 rounded bg-sky-600 px-4 py-2 text-white">Make me admin</button>
      <p role="alert" className="mt-3 text-sm text-red-600">{msg}</p>
    </div>
  );
}
