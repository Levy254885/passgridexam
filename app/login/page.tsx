"use client";
import { useState } from "react";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
export default function Login() {
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [msg, setMsg] = useState("");
  const go = () => { const n = new URLSearchParams(location.search).get("next"); location.href = n && n.startsWith("/") ? n : "/dashboard"; };
  const run = async (signup: boolean) => { setMsg(""); if (!auth) { setMsg("Firebase is not configured on this site."); return; } try { signup ? await createUserWithEmailAndPassword(auth, email, pw) : await signInWithEmailAndPassword(auth, email, pw); go(); } catch (e: any) { setMsg(e.code || "Error"); } };
  const inp = "w-full rounded border border-slate-300 px-3 py-2";
  return (<div className="mx-auto max-w-sm"><h1 className="text-2xl font-bold">Sign in or register</h1>
    <label className="mt-4 block text-sm" htmlFor="e">Email</label><input id="e" type="email" className={inp} value={email} onChange={(e) => setEmail(e.target.value)} />
    <label className="mt-3 block text-sm" htmlFor="p">Password</label><input id="p" type="password" className={inp} value={pw} onChange={(e) => setPw(e.target.value)} />
    {msg && <p role="alert" className="mt-2 text-sm text-red-600">{msg}</p>}
    <div className="mt-4 flex gap-2"><button onClick={() => run(false)} className="flex-1 rounded bg-brand py-2 font-semibold text-white">Log in</button><button onClick={() => run(true)} className="flex-1 rounded border py-2">Register</button></div>
    <button onClick={() => auth && email && sendPasswordResetEmail(auth, email).then(() => setMsg("Reset email sent"))} className="mt-3 text-sm text-brand">Forgot password?</button></div>);
}
