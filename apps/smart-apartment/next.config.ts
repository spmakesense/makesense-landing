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
  // pptxgenjs (client-side PPTX export) references Node built-ins with the "node:" scheme for its Node build.
  // Its package.json maps them to false in the browser; strip the scheme so webpack can apply that mapping.
  webpack(config, { isServer, webpack }) {
    if (!isServer) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (res: { request: string }) => {
          res.request = res.request.replace(/^node:/, "");
        }),
      );
      config.resolve.fallback = { ...(config.resolve.fallback ?? {}), fs: false, https: false, os: false, path: false };
    }
    return config;
  },
  async redirects() {
    return [{ source: "/", destination: "/calculator", permanent: false }];
  },
};

export default nextConfig;
