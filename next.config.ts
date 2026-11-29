import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    // React <ViewTransition>: a story's photo morphs from its card into the article.
    viewTransition: true,
  },
  // The share-card route reads these TTFs from disk; standalone output must carry them.
  outputFileTracingIncludes: {
    "/article/[slug]/opengraph-image": ["./assets/fonts/*.ttf", "./public/hudyat-wordmark.png"],
  },
  // shortcut: no CSP or HSTS yet; YouTube embeds and Supabase images need an allowlist, and HSTS needs HTTPS confirmed end to end.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wilbmjjlzgcywjltfcku.supabase.co",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
