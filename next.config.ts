import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  outputFileTracingExcludes: { '/*': ['./.tatwin-data/**/*'], '/api/quiz-*/**': ['./.quiz-data/**/*'] },
};

export default nextConfig;
