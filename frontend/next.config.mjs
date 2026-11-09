import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the project root to frontend/ so Next ignores lockfiles further up.
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  images: {
    remotePatterns: [
      // Local Django media in development
      { protocol: 'http', hostname: 'localhost', port: '8000', pathname: '/**' },
      // Cloudinary media in production
      { protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' },
    ],
  },
};

export default withNextIntl(nextConfig);
