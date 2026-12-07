import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // "standalone" is only for the self-hosted Docker/NAS build (see Dockerfile).
  // Vercel does its own serverless bundling and its build fails tracing
  // .next/next-server.js.nft.json when this is set, so skip it there.
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  // map-pins.ts reads public/tracks/*.geojson via a dynamically-built fs
  // path (to derive a ride's pin location from its track when frontmatter
  // has no explicit lat/lng). Next's file tracer can't statically resolve
  // that path, so without this it conservatively bundles all of public/
  // (hundreds of MB of trip photos) into the /map function, blowing past
  // Vercel's per-function size limit. public/ is always served by Vercel's
  // static CDN regardless, so no function ever actually needs it bundled.
  outputFileTracingExcludes: {
    "**/*": ["./public/**"],
  },
  images: {
    // Vercel Hobby bills image cache writes in 8KB units per variant, so
    // serve a single format and cap widths at 1920 (the 2048/3840 defaults
    // made retina screens and crawlers fetch very large copies).
    formats: ["image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Without this, /_next/image will optimize (and bill for) ANY path under
    // public/ — including non-image assets like public/tracks/*.geojson —
    // at any width/format a request asks for. Only these folders are ever
    // actually passed through next/image — markdown images count too, since
    // MdxImage uses next/image (e.g. content/gears/*.md → /gears/). Grep
    // content/ and src/ for local image paths when adding a new folder.
    localPatterns: [
      { pathname: "/trips/**" },
      { pathname: "/optimized/**" },
      { pathname: "/about/**" },
      { pathname: "/learning/**" },
      { pathname: "/gears/**" },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  turbopack: {
    root: __dirname,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The site never needs to be framed by another site.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
