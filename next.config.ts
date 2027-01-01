import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "flagcdn.com",
      },
      {
        protocol: "https",
        hostname: "images.printify.com",
      },
      {
        protocol: "https",
        hostname: "images-api.printify.com",
      },
      {
        protocol: "https",
        hostname: "*.cdn.printify.com",
      },
      {
        // Printify serves some uploaded mockups from this CDN
        protocol: "https",
        hostname: "d123s6f1z9g2wk.cloudfront.net",
      },
    ],
  },
};

export default nextConfig;
