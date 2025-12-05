import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "qrgshuxwcbmzuopcqvav.supabase.co",
      },
    ],
  },
}

export default nextConfig
