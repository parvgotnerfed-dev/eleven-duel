import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwind(),
    {
      name: "offline",
      apply: "build",
      closeBundle() {
        const files = readdirSync("dist", {
          recursive: true,
          withFileTypes: true,
        })
          .filter((f) => f.isFile() && f.name !== "sw.js")
          .map((f) => (f.parentPath + "/" + f.name).replace(/^dist\//, "./"));
        const hash = createHash("sha256");
        for (const file of files) hash.update(readFileSync("dist/" + file));
        writeFileSync(
          "dist/sw.js",
          `const assets=${JSON.stringify(files)},prefix='eleven-'+self.registration.scope+'-',key=prefix+'${hash.digest("hex").slice(0, 16)}';
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope)) e.respondWith(caches.open(key).then(async c=>await c.match(e.request.mode==='navigate'?'./index.html':e.request)||fetch(e.request)))}
`,
        );
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          network: ["peerjs"],
          motion: ["framer-motion"],
          react: ["react", "react-dom"],
        },
      },
    },
  },
});
