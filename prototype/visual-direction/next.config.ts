import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    agentRules: false,
    // pin the root so Next does not pick up the repo's lockfile one level up
    turbopack: { root: import.meta.dirname },
};

export default nextConfig;
