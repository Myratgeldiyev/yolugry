import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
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
