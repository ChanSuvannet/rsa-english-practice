import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The first site (plain HTML on Vercel with cleanUrls) served pages without ".html".
  // Keep every old link working: papers students bookmarked and shared, and the first lessons.
  async rewrites() {
    return [{ source: "/papers/:name([^./]+)", destination: "/papers/:name.html" }];
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      // The first scholarship tests (2026) were published at /scholarship/s-NN before tests were grouped by year.
      { source: "/scholarship/:id(s-0[1-4])", destination: "/scholarship/2026/:id", permanent: true },
      { source: "/lessons/b1-grammar-01:ext(\\.html)?", destination: "/b1/grammar/present-perfect", permanent: false },
      { source: "/lessons/b1-vocabulary-01:ext(\\.html)?", destination: "/b1/vocabulary/1", permanent: false },
      { source: "/lessons/b1-reading-01:ext(\\.html)?", destination: "/b1/reading/main-idea", permanent: false },
    ];
  },
};

export default nextConfig;
