import path from "node:path";
import type { Plugin } from "vite";

const FONT_URL_NAMESPACE = "_vinext_fonts";

/**
 * Repair self-hosted font URLs on Windows.
 *
 * vinext caches Google Fonts under `<root>/.vinext/fonts` and rewrites the
 * absolute paths in the generated `@font-face` CSS to the URL its dev
 * middleware and `writeBundle` hook serve them from. That rewrite compares the
 * CSS against `path.join(root, ".vinext", "fonts")` — backslashes on Windows —
 * while the CSS itself stores the path with forward slashes. The comparison
 * fails, no replacement happens, and `C:/…/.vinext/fonts/…` reaches the
 * browser, which refuses to load a `file://` URL from an http page.
 *
 * On Linux and macOS both strings already match, vinext's own rewrite wins, and
 * this plugin finds nothing to do.
 */
export function fontUrls(): Plugin {
  let cacheDir = "";
  let servedPrefix = `/assets/${FONT_URL_NAMESPACE}`;

  return {
    name: "a11y-lab:font-urls",
    // Must run after vinext's own transform has embedded the font CSS.
    enforce: "post",
    configResolved(config) {
      cacheDir = path
        .join(config.root, ".vinext", "fonts")
        .replaceAll("\\", "/");
      const assetsDir = config.build?.assetsDir || "assets";
      servedPrefix = `/${assetsDir}/${FONT_URL_NAMESPACE}`;
    },
    transform(code) {
      if (!cacheDir || !code.includes(cacheDir)) return null;
      return { code: code.split(cacheDir).join(servedPrefix), map: null };
    },
  };
}
