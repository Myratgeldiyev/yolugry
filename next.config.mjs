import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "192.168.31.35",
        port: "8000",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api-dev.yolugry.com",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "api-dev.yolugry.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.yolugry.com",
        pathname: "/**",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
