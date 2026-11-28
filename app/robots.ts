import { SITE } from "@/lib/firebase";
export default function robots() { return { rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/cart", "/admin"] }, sitemap: `${SITE}/sitemap.xml` }; }
