const path = require("path");
module.exports = { images: { unoptimized: true }, webpack(c) {
  if (process.env.PREVIEW) { const m = (n) => path.resolve(__dirname, "preview/" + n);
    c.resolve.alias = { ...c.resolve.alias, "firebase/firestore": m("firestore.ts"), "firebase/auth": m("auth.ts"), "firebase/functions": m("functions.ts"), "firebase/storage": m("storage.ts") }; }
  return c; } };
