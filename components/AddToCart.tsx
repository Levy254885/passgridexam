"use client";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
export default function AddToCart({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  return <button onClick={() => { addToCart(id); setDone(true); }} className="w-full rounded bg-brand px-4 py-2.5 font-semibold text-white hover:bg-brand-dark">{done ? "Added – view cart in header" : "Add to cart"}</button>;
}
