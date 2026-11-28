"use client";
export const getCart = (): string[] => { try { return JSON.parse(localStorage.getItem("pg_cart") || "[]"); } catch { return []; } };
export const setCart = (c: string[]) => { localStorage.setItem("pg_cart", JSON.stringify(c)); window.dispatchEvent(new Event("pg_cart")); };
export const addToCart = (id: string) => { const c = getCart(); if (!c.includes(id)) setCart([...c, id]); }; // digital: one copy each
