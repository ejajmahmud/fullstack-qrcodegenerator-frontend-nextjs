/* eslint-disable @typescript-eslint/no-var-requires */
/** @type {import("next").NextConfig} */

let withBundleAnalyzer;
try {
  withBundleAnalyzer = require('@next/bundle-analyzer')({
    enabled: process.env.ANALYZE === 'true',
  });
} catch (error) {
  // Bundle analyzer not installed, use identity function
  withBundleAnalyzer = (config) => config;
}

module.exports = withBundleAnalyzer({
  reactStrictMode: true,
  images: {
    formats: ['image/webp'],
    domains: ['api.site.fr', 'localhost'],
  },
  env: {
    api: process.env.BACKEND_URL,
    analyze: 'false',
  },
  experimental: {
    scrollRestoration: true,
  },
});
