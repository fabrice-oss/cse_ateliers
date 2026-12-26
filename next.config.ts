import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/studio/*': ['./lib/studio/ui/**/*'] },
  outputFileTracingExcludes: { '/*': ['./.tatwin-data/**/*'], '/api/quiz-*/**': ['./.quiz-data/**/*'] },
};

export default nextConfig;
