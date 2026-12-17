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
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(key).then(async c=>{
    if(req.mode==='navigate'){
      try{
        const res=await fetch(req,{cache:'no-cache'});
        if(res.ok)return res;
      }catch{}
      return await c.match('./index.html')||Response.error();
    }
    return await c.match(req)||fetch(req);
  }));
}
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
