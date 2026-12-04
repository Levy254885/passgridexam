const path = require("path");
module.exports = {
  images: { unoptimized: true },
  async headers() {
    const sec = [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "X-Frame-Options", value: "DENY" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }];
    // No caching while the site is being set up (static JS/images keep their normal hashed caching).
    return [{ source: "/:path*", headers: sec }, { source: "/((?!_next/static|_next/image).*)", headers: [{ key: "Cache-Control", value: "no-store, must-revalidate" }] }];
  },
  webpack(c) {
    if (process.env.PREVIEW) { const m = (n) => path.resolve(__dirname, "preview/" + n);
      c.resolve.alias = { ...c.resolve.alias, "firebase/firestore": m("firestore.ts"), "firebase/auth": m("auth.ts"), "firebase/functions": m("functions.ts"), "firebase/storage": m("storage.ts") }; }
    return c;
  },
};
