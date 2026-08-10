import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const siteUrl = "https://a11y-exercises.github.io";

const siteName = "Accessibility Exercises";
const siteDescription =
  "Twenty free hands-on web accessibility exercises. Fix broken markup in the " +
  "browser and get checked against the real accessibility tree — no signup, " +
  "no install.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Accessibility Exercises — Practise ARIA & WCAG in the Browser",
    // Exercise pages supply their own title; keep the topic in every one.
    template: "%s — Accessibility Exercises",
  },
  description: siteDescription,
  applicationName: siteName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName,
    title: "Accessibility Exercises — Practise ARIA & WCAG in the Browser",
    description: siteDescription,
    locale: "en",
    images: [{ url: "/icon.png", width: 512, height: 512, alt: siteName }],
  },
  twitter: {
    card: "summary",
    title: "Accessibility Exercises — Practise ARIA & WCAG in the Browser",
    description: siteDescription,
    images: ["/icon.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: siteName,
    description: siteDescription,
    url: siteUrl,
    inLanguage: "en",
    isAccessibleForFree: true,
    learningResourceType: "Exercise",
    educationalLevel: "Beginner to intermediate",
    teaches: [
      "Web accessibility",
      "WCAG 2.1",
      "WAI-ARIA",
      "Semantic HTML",
      "Screen reader behaviour",
      "Keyboard navigation",
    ],
    license: "https://opensource.org/licenses/MIT",
    isBasedOn: "https://www.w3.org/WAI/standards-guidelines/wcag/",
  };

  // Runs before first paint, so a dark-theme visitor never sees a light flash.
  // Mirrors the storage key and fallback in components/lab-app.tsx.
  const themeScript = `(function(){try{var t=localStorage.getItem("a11y-lab:v5:theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})()`;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          // Static, author-controlled object; no user input reaches this.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        {/* Cloudflare Web Analytics — cookieless page views, no personal data. */}
        <script
          type="module"
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "04e0a894534243c7b877806c8fa245d1"}'
        />
      </body>
    </html>
  );
}
