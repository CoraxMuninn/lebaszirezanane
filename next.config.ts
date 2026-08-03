import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: `
    default-src 'self';
    script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ""};
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https:;
    font-src 'self';
    connect-src 'self' https://api.uploadthing.com https://*.ufs.sh https://*.ingest.uploadthing.com;
    frame-ancestors 'none';
    base-uri 'self';
    form-action 'self';
  `
              .replace(/\s{2,}/g, " ")
              .trim(),
          },

          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
    ];
  },
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,

  // Permanent redirects for category slugs removed by the category-hierarchy
  // migration (see scripts/migrate-categories.ts). Old bookmarks, backlinks
  // and indexed URLs keep working:
  //   /shop/padded-bras           -> /shop/bras                      (پددار merged into سوتین)
  //   /shop/thong-panties         -> /shop/thong-backless-panties    (لامبادا merged into لامبادا و بکلس)
  //   /shop/backless-panties      -> /shop/thong-backless-panties    (بدون پشت merged into لامبادا و بکلس)
  async redirects() {
    return [
      {
        source: "/shop/padded-bras",
        destination: "/shop/bras",
        permanent: true,
      },
      {
        source: "/shop/thong-panties",
        destination: "/shop/thong-backless-panties",
        permanent: true,
      },
      {
        source: "/shop/backless-panties",
        destination: "/shop/thong-backless-panties",
        permanent: true,
      },
    ];
  },

  // Keep the native SQLite driver (and its Prisma adapter) external so the
  // native binaries are not bundled/transpiled by the server compiler.
  serverExternalPackages: [],

  // Allow optimized remote images served by UploadThing (product variants,
  // admin gallery uploads, article featured images, avatars, etc.).
  // UploadThing's default CDN domains are utfs.io and *.ufs.sh.
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 7,
    remotePatterns: [
      { protocol: "https", hostname: "utfs.io" },
      { protocol: "https", hostname: "*.ufs.sh" },
    ],
  },
};

export default nextConfig;
