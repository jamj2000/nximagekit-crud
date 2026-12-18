/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ik.imagekit.io',
      },
    ],
  },
  experimental: {
    agentUpgrade: 'latest',
    serverActions: {
      // Maximum size of the request body
      bodySizeLimit: '4mb',
    },
  },
}

export default nextConfig;

