module.exports = {
  apps: [
    {
      name: 'yolugry_client',
      script: './node_modules/next/dist/bin/next', // changed
      exec_mode: 'cluster',
      instances: '1',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
