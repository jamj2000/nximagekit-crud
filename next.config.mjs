/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.cloudinary.com',
      },
    ],
  },
  experimental: {
    agentUpgrade: 'latest',
    serverActions: {
      // By default, the maximum size of the request body sent to a Server Action is 1MB
      bodySizeLimit: '4mb',
    },
  },
}

export default nextConfig;
