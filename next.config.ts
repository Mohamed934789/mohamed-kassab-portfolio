import type { NextConfig } from 'next';

const config: NextConfig = {
  // A fresh local output path can avoid OneDrive locks without deleting prior builds.
  // Vercel uses the standard .next output when this optional override is unset.
  distDir: process.env.PORTFOLIO_BUILD_DIR || '.next',
};

export default config;
