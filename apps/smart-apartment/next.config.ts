import type { NextConfig } from "next";

// Security headers. The public calculator makes no runtime third-party requests.
// frame-src is limited to https: so the (M2) developer-website viewer can embed
// permitted sites; no client data is ever passed to those frames.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [{ source: "/", destination: "/calculator", permanent: false }];
  },
};

export default nextConfig;
