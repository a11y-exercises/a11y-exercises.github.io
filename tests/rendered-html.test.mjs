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

test("server-renders the A11y Lab application shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(
    html,
    /<title>A11y Lab — hands-on accessibility exercises<\/title>/i,
  );
  assert.match(html, /A11y Lab/);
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
