// สร้าง out/sw.js หลัง next build: เก็บทุกไฟล์ของ static export ลงเครื่องตั้งแต่เปิดครั้งแรก
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const OUT = "out";
const hash = createHash("sha256");
const urls = [];

// Next บน Windows เขียนไฟล์ prefetch เป็นโฟลเดอร์ซ้อน (__next.a/b/__PAGE__.txt)
// แต่เบราว์เซอร์ขอเป็น __next.a.b.__PAGE__.txt จึงทำสำเนาชื่อนั้นไว้ (build บน Linux ไม่มีโฟลเดอร์แบบนี้)
function flattenSegments(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const full = path.join(dir, e.name);
    if (!e.name.startsWith("__next.")) {
      flattenSegments(full);
      continue;
    }
    for (const f of fs.readdirSync(full, { recursive: true })) {
      const src = path.join(full, f);
      if (fs.statSync(src).isFile()) fs.copyFileSync(src, `${full}.${f.split(path.sep).join(".")}`);
    }
    fs.rmSync(full, { recursive: true });
  }
}

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const file = path.join(dir, e.name);
    if (e.isDirectory()) {
      walk(file);
      continue;
    }
    const rel = path.relative(OUT, file).split(path.sep).join("/");
    if (rel === "sw.js" || rel === "404.html" || rel.startsWith(".") || rel.startsWith("screenshots/")) continue;
    hash.update(rel).update(fs.readFileSync(file));
    // hosting เปิด cleanUrls: หน้า x.html ถูกเรียกเป็น /x
    urls.push("/" + rel.replace(/(^|\/)index\.html$/, "").replace(/\.html$/, ""));
  }
}
flattenSegments(OUT);
walk(OUT);

const sw = `// สร้างอัตโนมัติโดย scripts/gen-sw.mjs ห้ามแก้ด้วยมือ
const CACHE = "motionlab-${hash.digest("hex").slice(0, 12)}";
const URLS = ${JSON.stringify(urls)};

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (let i = 0; i < URLS.length; i += 12) {
      await Promise.all(URLS.slice(i, i + 12).map(async (url) => {
        const res = await fetch(url, { cache: "reload" });
        if (!res.ok) throw new Error(url + " " + res.status);
        // คำตอบที่ถูก redirect ใช้กับการเปิดหน้าไม่ได้ จึงห่อใหม่
        await cache.put(url, res.redirected ? new Response(await res.blob(), { headers: res.headers }) : res);
      }));
    }
  })());
});

// รุ่นใหม่จะเริ่มใช้เมื่อปิดแอปทุกแท็บแล้ว หน้าเก่าที่เปิดอยู่จึงไม่ได้ไฟล์ปนกันสองรุ่น
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("motionlab-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // Next ยิง HEAD เช็กว่าหน้ามีอยู่ก่อนเตรียมลิงก์ ต้องตอบจากเครื่องด้วย
  if ((req.method !== "GET" && req.method !== "HEAD") || url.origin !== self.location.origin) return;
  const key = url.pathname.replace(/\\.html$/, "").replace(/(.)\\/$/, "$1");
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key === "/index" ? "/" : key, { ignoreSearch: true, ignoreVary: true });
    if (hit) return req.method === "HEAD" ? new Response(null, { headers: hit.headers }) : hit;
    try {
      return await fetch(req);
    } catch (err) {
      if (req.mode === "navigate") return (await cache.match("/")) ?? Response.error();
      throw err;
    }
  })());
});
`;
fs.writeFileSync(path.join(OUT, "sw.js"), sw);
console.log(`sw.js: เก็บ ${urls.length} ไฟล์สำหรับใช้ออฟไลน์`);
