declare module "@guidepup/virtual-screen-reader/browser.js" {
  export { virtual } from "@guidepup/virtual-screen-reader";
}

// Vite's `?raw` suffix: the module's text rather than its evaluated exports.
declare module "*?raw" {
  const contents: string;
  export default contents;
}
