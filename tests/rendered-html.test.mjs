import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the application shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Accessibility Exercises — [^<]*<\/title>/i);
  assert.match(html, /Untangle the div soup/);
  assert.match(html, /aria-label="Workspace"/);
  assert.match(html, /\/index\.html/);
  assert.match(html, /Preview/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);

  const document = new JSDOM(html).window.document;
  const skipLink = document.querySelector("a.skip-link");
  assert.equal(skipLink?.getAttribute("href"), "#main-content");
  assert.equal(skipLink?.textContent?.trim(), "Skip to exercise");
  assert.equal(
    document.querySelector("main#main-content")?.getAttribute("tabindex"),
    "-1",
  );

  const progress = document.querySelector('[role="progressbar"]');
  assert.equal(progress?.getAttribute("aria-label"), "Course progress");
  assert.equal(progress?.getAttribute("aria-valuemin"), "0");
  assert.equal(progress?.getAttribute("aria-valuemax"), "20");
  assert.equal(progress?.getAttribute("aria-valuenow"), "0");
  assert.match(progress?.getAttribute("aria-valuetext") ?? "", /0 of 20/i);

  const themeToggle = document.querySelector(
    'button[aria-label="Dark theme"]',
  );
  assert.equal(themeToggle?.getAttribute("aria-pressed"), "false");

  const preview = document.querySelector("iframe.preview-frame");
  assert.match(
    preview?.getAttribute("title") ?? "",
    /intentional accessibility issues/i,
  );

  const favicon = document.querySelector('link[rel="icon"]');
  assert.match(favicon?.getAttribute("href") ?? "", /\/icon\.png/i);
});

test("exposes the metadata search engines rely on", async () => {
  const html = await (await render()).text();
  const document = new JSDOM(html).window.document;

  assert.equal(
    document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    "https://a11y-exercises.github.io/",
  );

  const description = document
    .querySelector('meta[name="description"]')
    ?.getAttribute("content");
  assert.ok(
    description && description.length > 80 && description.length <= 165,
    `description should be 80–165 chars, got ${description?.length}`,
  );

  for (const property of ["og:title", "og:description", "og:url", "og:image"]) {
    assert.ok(
      document.querySelector(`meta[property="${property}"]`),
      `missing ${property}`,
    );
  }
  assert.ok(document.querySelector('meta[name="twitter:card"]'));

  const structuredData = document.querySelector(
    'script[type="application/ld+json"]',
  );
  assert.ok(structuredData, "missing JSON-LD");
  const parsed = JSON.parse(structuredData.textContent ?? "{}");
  assert.equal(parsed["@type"], "LearningResource");
  assert.equal(parsed.isAccessibleForFree, true);
});

test("links every exercise at its own crawlable URL", async () => {
  const html = await (await render()).text();
  const document = new JSDOM(html).window.document;

  const hrefs = [...document.querySelectorAll("a.exercise-link")].map((link) =>
    link.getAttribute("href"),
  );
  assert.equal(hrefs.length, 20);
  for (let id = 1; id <= 20; id += 1) {
    assert.ok(
      hrefs.includes(`/exercise/${id}/`),
      `exercise ${id} has no crawlable link`,
    );
  }
});

test("sitemap covers every exercise", async () => {
  const { readFileSync } = await import("node:fs");
  const sitemap = readFileSync(
    new URL("../public/sitemap.xml", import.meta.url),
    "utf8",
  );

  // Exercise 1 is canonicalised to the site root, so it is listed as "/".
  assert.match(sitemap, /<loc>https:\/\/a11y-exercises\.github\.io\/<\/loc>/);
  for (let id = 2; id <= 20; id += 1) {
    assert.match(
      sitemap,
      new RegExp(`<loc>https://a11y-exercises\\.github\\.io/exercise/${id}/</loc>`),
      `sitemap is missing exercise ${id}`,
    );
  }
});
