// ===========================================
// next.config.ts — Enhanced Configuration
// ===========================================

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Performance
  reactStrictMode: true,
// Ignore TypeScript errors during build
  typescript: {
    ignoreBuildErrors: true,
  },
  // Image optimization
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },

  // Experimental features
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', 'recharts'],
  },
  
};

export default nextConfig;
