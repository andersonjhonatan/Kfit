import type { NextConfig } from 'next';

// STATIC_EXPORT=1 gera o site em /out (prévia estática). Na Vercel, roda normal.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // O Prisma sem motor nativo lê query_compiler_bg.wasm do disco; sem isto a Vercel não empacota o arquivo.
  outputFileTracingIncludes: {
    '/**': ['./node_modules/.pnpm/@prisma+client*/node_modules/.prisma/client/*.wasm'],
  },
  ...(process.env.STATIC_EXPORT ? { output: 'export' as const, images: { unoptimized: true } } : {}),
};

export default nextConfig;
