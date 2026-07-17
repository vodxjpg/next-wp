import type { NextConfig } from "next";

const wpEndpoint = process.env.WP_GRAPHQL_ENDPOINT ?? "";
let wpHost = "";
try {
  wpHost = new URL(wpEndpoint).host;
} catch {
  wpHost = "";
}

const nextConfig: NextConfig = {
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    remotePatterns: wpHost
      ? [{ protocol: "https", hostname: wpHost }]
      : [],
  },
};

export default nextConfig;
