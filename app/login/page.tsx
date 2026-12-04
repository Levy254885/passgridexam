"use client";
import { useEffect, useState } from "react";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
const friendly = (c: string) => (({
  "auth/invalid-credential": "Wrong email or password.", "auth/user-not-found": "No account with that email.", "auth/wrong-password": "Wrong email or password.",
  "auth/email-already-in-use": "That email already has an account. Use Log in instead.", "auth/weak-password": "Password must be at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.", "auth/operation-not-allowed": "Email/password sign-in is not enabled in Firebase yet (Firebase → Authentication → Sign-in method).",
  "auth/network-request-failed": "Network error. Check your connection.", "auth/too-many-requests": "Too many attempts. Try again in a few minutes.",
}) as Record<string, string>)[c] || (c.includes("api-key") ? "Firebase API key is invalid. Check the Vercel environment variables." : c);
export default function Login() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (new URLSearchParams(location.search).get("mode") === "signup") setMode("signup"); }, []);
  const go = () => { const n = new URLSearchParams(location.search).get("next"); location.href = n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard"; };
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setMsg("");
    if (!auth) { setMsg("Firebase is not configured on this site yet."); return; }
    setBusy(true);
    try { const cred = mode === "signup" ? await createUserWithEmailAndPassword(auth, email.trim(), pw) : await signInWithEmailAndPassword(auth, email.trim(), pw);
      try { const ur = doc(db, "users", cred.user.uid); if (!(await getDoc(ur)).exists()) await setDoc(ur, { email: cred.user.email || "", displayName: "", createdAt: serverTimestamp() }); } catch {}
      go(); }
    catch (err: any) { setMsg(friendly(err?.code || err?.message || "Something went wrong")); setBusy(false); } };
  const reset = async () => { setMsg(""); if (!auth || !email) { setMsg("Type your email first, then press Forgot password."); return; }
    try { await sendPasswordResetEmail(auth, email.trim()); setMsg("Password reset email sent. Check your inbox."); } catch (err: any) { setMsg(friendly(err?.code || "Could not send reset email")); } };
  const inp = "mt-1 w-full rounded border border-slate-300 px-3 py-2.5";
  return (<div className="mx-auto max-w-sm px-4"><div className="grid grid-cols-2 rounded border text-sm font-semibold">
      <button type="button" aria-pressed={mode === "login"} onClick={() => setMode("login")} className={`py-2.5 ${mode === "login" ? "bg-sky-600 text-white" : ""}`}>Log in</button>
      <button type="button" aria-pressed={mode === "signup"} onClick={() => setMode("signup")} className={`py-2.5 ${mode === "signup" ? "bg-sky-600 text-white" : ""}`}>Sign up</button></div>
    <h1 className="mt-5 text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
    <form onSubmit={submit} className="mt-4">
      <label className="block text-sm" htmlFor="e">Email</label><input id="e" type="email" required autoComplete="email" className={inp} value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="mt-3 block text-sm" htmlFor="p">Password</label><input id="p" type="password" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} className={inp} value={pw} onChange={(e) => setPw(e.target.value)} />
      {msg && <p role="alert" className="mt-3 text-sm text-red-600">{msg}</p>}
      <button type="submit" disabled={busy} className="mt-4 w-full rounded bg-pink-500 py-3 font-semibold text-white hover:bg-pink-600 disabled:opacity-60">{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button></form>
    {mode === "login" && <button type="button" onClick={reset} className="mt-3 text-sm text-sky-700">Forgot password?</button>}</div>);
}
