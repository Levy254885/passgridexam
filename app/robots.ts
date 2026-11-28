import { SITE } from "@/lib/site";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/cart", "/admin"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
