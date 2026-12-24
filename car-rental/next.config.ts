import type { NextConfig } from "next";

// GitHub Pages serves plain files, so that build is a static export under /<repo>/<site>.
// Vercel does not set PAGES_BASE_PATH and builds the site as usual.
const pagesBasePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  ...(pagesBasePath && {
    output: "export",
    basePath: pagesBasePath,
    trailingSlash: true,
    env: { NEXT_PUBLIC_SHOWCASE: "1" },
  }),
  // Next.js can't combine these two with a static export yet.
  cacheComponents: !pagesBasePath,
  partialPrefetching: !pagesBasePath,
  images: pagesBasePath
    ? { loader: "custom", loaderFile: "./src/lib/unsplashLoader.ts" }
    : { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }] },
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
