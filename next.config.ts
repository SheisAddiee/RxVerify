import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Static export: `npm run build` writes a plain website to `out/`
  // that any static host (Netlify, Vercel, GitHub Pages, cPanel) can serve.
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
