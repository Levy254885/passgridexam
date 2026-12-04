"use client";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
export const getCart = (): string[] => { try { return JSON.parse(localStorage.getItem("pg_cart") || "[]"); } catch { return []; } };
export const setCart = (c: string[]) => { localStorage.setItem("pg_cart", JSON.stringify(c)); window.dispatchEvent(new Event("pg_cart"));
  try { if (auth?.currentUser) setDoc(doc(db, "carts", auth.currentUser.uid), { ids: c }).catch(() => {}); } catch {} }; // saved to the account when signed in
export const addToCart = (id: string) => { const c = getCart(); if (!c.includes(id)) setCart([...c, id]); }; // digital: one copy each
