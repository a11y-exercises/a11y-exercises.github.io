/**
 * Write public/sitemap.xml and public/robots.txt from the exercise list, so the
 * sitemap cannot drift as exercises are added or removed.
 *
 * Run by `npm run build` before the app is built, since anything in public/ is
 * copied into the export verbatim.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = "https://a11y-exercises.github.io";

// Read the ids straight out of the source rather than importing it: the module
// is TypeScript and pulls in the whole app.
const source = readFileSync(join(root, "app/lib/exercises.ts"), "utf8");
const ids = [...source.matchAll(/^\s{4}id: (\d+),$/gm)].map((match) =>
  Number(match[1]),
);

if (ids.length === 0) {
  throw new Error("No exercise ids found — has exercises.ts changed shape?");
}

// Exercise 1 is canonicalised to the site root, so it is not listed separately.
const urls = [
  { loc: `${siteUrl}/`, priority: "1.0" },
  ...ids
    .filter((id) => id !== 1)
    .map((id) => ({ loc: `${siteUrl}/exercise/${id}/`, priority: "0.8" })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ loc, priority }) =>
      `  <url>\n    <loc>${loc}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

writeFileSync(join(root, "public/sitemap.xml"), sitemap);
writeFileSync(join(root, "public/robots.txt"), robots);

console.log(`sitemap: ${urls.length} urls from ${ids.length} exercises`);
