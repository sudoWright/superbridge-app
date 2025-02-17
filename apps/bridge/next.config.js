/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["ui"],
  webpack: (config) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    config.externals.push('pino-pretty', 'lokijs', 'encoding')

    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ethereum-optimism.github.io",
        port: "",
        pathname: "/data/**",
      },
      {
        protocol: 'https',
        hostname: 'get.superbridge.app',
        pathname: '/img/**',
      },
    ],
  },
  optimizeFonts: false,
  experimental: {
    optimizeCss: true,
    bundlePagesExternals: true,
  },

  async rewrites() {
    return [
      {
        source: "/get",
        destination: `https://get.superbridge.app/get`,
      },
      {
        source: "/get/:path+",
        destination: `http://get.superbridge.app/get/:path+`,
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/blog",
        destination:
          "https://mirror.xyz/0xfb18aAc9D6ABbDD00fd59dD15d03a49428A3fe22",
        permanent: true,
      },
      {
        source: "/docs",
        destination: "https://docs.superbridge.app",
        permanent: true,
      },
      {
        source: "/help",
        destination: "https://help.superbridge.app",
        permanent: true,
      },
      {
        source: "/support",
        destination: "https://help.superbridge.app",
        permanent: true,
      },
      {
        source: "/register",
        destination: "https://dashboard.superbridge.app/register",
        permanent: true,
      },
      {
        source: "/rollies",
        destination: "/get",
        permanent: true,
      },
    ];
  },
};

const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});
module.exports = withBundleAnalyzer(config);
