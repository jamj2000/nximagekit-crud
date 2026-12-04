/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ik.imagekit.io',
      },
    ],
  },
  experimental: {
    serverActions: {
      // Maximum size of the request body
      bodySizeLimit: '4mb',
    },
  },
}

export default nextConfig;

