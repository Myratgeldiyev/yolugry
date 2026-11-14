import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Don't generate frontend/AGENTS.md on `next dev`.
  agentRules: false,
  // Pin the project root to frontend/ so Next ignores lockfiles further up.
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  // Debug logs stay in development; production keeps errors and warnings.
  compiler: {
    removeConsole:
      process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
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
