/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      // Allow CLI targets to hit API routes directly
      { source: '/login', destination: '/api/login' },
      { source: '/create-appointment', destination: '/api/create-appointment' }
    ];
  }
};

module.exports = nextConfig;