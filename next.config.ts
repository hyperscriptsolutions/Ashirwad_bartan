import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: ['mongoose', 'bcryptjs', 'xlsx', 'mongodb'],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.ignoreWarnings = [
        ...(config.ignoreWarnings || []),
        /Can't resolve 'aws4'/,
        /Can't resolve 'mongodb-client-encryption'/,
        /Can't resolve 'kerberos'/,
        /Can't resolve '@mongodb-js\/zstd'/,
        /Can't resolve 'snappy'/,
      ];
    }
    return config;
  },
};

export default nextConfig;
