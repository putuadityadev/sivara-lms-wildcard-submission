module.exports = {
  apps: [
    {
      name: 'sivara-backend',
      script: './dist/main.js',
      instances: 4,              // 4 instances untuk load balancing
      exec_mode: 'cluster',      // Cluster mode untuk multi-core
      
      // Environment
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      
      // Resource limits
      max_memory_restart: '1G',  // Restart jika memory > 1GB
      
      // Logging
      error_file: '/var/log/pm2/sivara-backend-error.log',
      out_file: '/var/log/pm2/sivara-backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      
      // Auto restart
      autorestart: true,
      watch: false,              // Disable watch di production
      max_restarts: 10,
      min_uptime: '10s',
      
      // Graceful shutdown
      kill_timeout: 15000,
      wait_ready: true,
      listen_timeout: 10000,
    },
  ],
};