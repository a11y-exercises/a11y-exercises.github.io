import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages: the app is fully client-side.
  output: "export",
  // Served from the root of https://a11y-exercises.github.io/, so no basePath.
  // Note: vinext 0.0.50 cannot combine `basePath` with `output: 'export'` —
  // the prerender server ignores the prefix and skips `/`.
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
