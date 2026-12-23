module.exports = {
  apps: [
    {
      name: 'harpertrump-mainpage',
      script: './dist/server/entry.mjs',
      cwd: '/var/www/harpertrump',
      exec_mode: 'fork',
      node_args: '--env-file=/var/www/harpertrump/.env',
      instances: 1,
      autorestart: true,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
