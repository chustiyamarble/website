import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const products = JSON.parse(await readFile(resolve(root, "src/data/israr-catalog.json"), "utf8"));
const categories = [...new Set(products.flatMap((product) => product.categories ?? [product.category]))];
const paths = [
  "/",
  "/catalogue",
  "/projects",
  "/our-story",
  "/contact",
  ...categories.map((slug) => `/collections/${encodeURIComponent(slug)}`),
  ...products.map((product) => `/products/${encodeURIComponent(product.slug)}`),
];
const urls = [...new Set(paths)].map((path) => `  <url><loc>https://chustiyamarble.com${path}</loc></url>`).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

await writeFile(resolve(root, "public/sitemap.xml"), sitemap, "utf8");
console.log(`Generated sitemap with ${new Set(paths).size} URLs.`);
