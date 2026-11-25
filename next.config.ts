import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  devIndicators: false, // Keep development chrome from covering the mobile learning dock.
  serverExternalPackages: ['ws'], // Keep Node's optional WebSocket bindings out of the server bundle.
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [
      {
        pathname: '/images/**',
      },
      {
        pathname: '/brand/**',
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'image.pollinations.ai',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
  outputFileTracingExcludes: {
    '*': [
      './docs/**/*',
      './tests/**/*',
      './scripts/**/*',
      './.local/**/*',
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy-Report-Only',
            value: `
              default-src 'self';
              script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://www.googletagmanager.com https://www.youtube.com https://www.youtube-nocookie.com https://s.ytimg.com https://www.google.com https://*.googleapis.com https://js.puter.com;
              connect-src 'self' https://api.puter.com https://js.puter.com https://api.elevenlabs.io https://api.murf.ai https://*.murf.ai https://api.speechma.com https://api.streamelements.com https://www.google-analytics.com https://api.dictionaryapi.dev https://stats.g.doubleclick.net https://api.datamuse.com https://generativelanguage.googleapis.com https://www.google.com https://*.googleapis.com wss://*.googleapis.com wss://www.google.com https://image.pollinations.ai;
              frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com;
              style-src 'self' 'unsafe-inline';
              img-src 'self' data: https: https://image.pollinations.ai;
              media-src 'self' https: data: blob:;
              font-src 'self' data:;
              worker-src 'self' blob:;
            `.replace(/\s{2,}/g, ' ').trim()
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ];
  },
  async redirects() {
    return [
      {
        source: '/my-words',
        destination: '/',
        permanent: true,
      },
      {
        source: '/flashcards',
        destination: '/',
        permanent: true,
      },
      {
        source: '/roleplay',
        destination: '/',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
