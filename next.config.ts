import type { NextConfig } from "next";

// GitHub Pages serves the site from /watch-website, so production builds set
// PAGES_BASE_PATH=/watch-website. Local dev leaves it empty.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Plain static files, so the site can be hosted on GitHub Pages.
  // (Cache Components and Partial Prefetching don't work with static export.)
  output: "export",
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
