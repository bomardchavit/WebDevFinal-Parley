/** @type {import('next').NextConfig} */
// Split dev and build caches so `next dev` and `next build` can never corrupt
// each other's .next directory. Next.js sets NODE_ENV=development for `next dev`
// and NODE_ENV=production for `next build` / `next start` before loading this
// config, so the switch is automatic.
const isProduction = process.env.NODE_ENV === 'production';

const nextConfig = {
  distDir: isProduction ? '.next' : '.next-dev',
};

module.exports = nextConfig;
