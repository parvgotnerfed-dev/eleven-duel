// Reuse the application and embed all assets so local play works from a file URL.
import { build } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const result = await build({
  configFile: false,
  base: "./",
  publicDir: false,
  plugins: [react(), tailwind()],
  build: {
    write: false,
    assetsInlineLimit: 1000000,
    rollupOptions: { output: { inlineDynamicImports: true } },
    chunkSizeWarningLimit: 900,
  },
});
const js = result.output.find((x) => x.type === "chunk").code;
const css = result.output.find((x) => x.fileName.endsWith(".css")).source;
const images = Object.fromEntries(
  ["football", "cricket"].map((m) => [
    "./" + m + ".webp",
    "data:image/webp;base64," +
      readFileSync("public/" + m + ".webp").toString("base64"),
  ]),
);
const html = readFileSync("index.html", "utf8")
  .replace(/<link rel="icon"[^>]*>/, "")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
let output = html;
for (const [path, data] of Object.entries(images))
  output = output.replaceAll(path, data);
mkdirSync("standalone", { recursive: true });
writeFileSync("standalone/Eleven-Duel-Offline.html", output);
