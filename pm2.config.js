module.exports = {
  apps: [
    {
      name: 'yolugry_client',
      script: './node_modules/next/dist/bin/next', // changed
      exec_mode: 'cluster',
      instances: '1',
      args: 'start',
      env_development: {
        NODE_ENV: 'development',
        PORT: 3000,
        NEXT_PUBLIC_BASE_IP: 'https://api-dev.yolugry.com/',
        SITE_URL: 'https://yolugry.com/',
      },
      env_prod: {
        NODE_ENV: 'production',
        PORT: 3000,
        NEXT_PUBLIC_BASE_IP: 'https://api.yolugry.com/',
        SITE_URL: 'https://yolugry.com/',
      },
    },
  ],
};
