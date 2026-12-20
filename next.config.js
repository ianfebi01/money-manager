import bundleAnalyzer from '@next/bundle-analyzer'
import createNextIntlPlugin from 'next-intl/plugin'
import withPWAInit from 'next-pwa'

const withBundleAnalyzer = bundleAnalyzer( {
  enabled : process.env.ANALYZE === 'true',
} )

const withPWA = withPWAInit( {
  dest        : 'public',
  register    : true,
  skipWaiting : true,
  disable     : process.env.NODE_ENV === 'development',
} )

/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode : false,

  output : 'standalone',
  images : {
    remotePatterns : [
      {
        protocol : 'https',
        hostname : 'avatars.githubusercontent.com',
        port     : '',
        pathname : '/u/**',
      },
      {
        protocol : 'https',
        hostname : 'res.cloudinary.com',
        port     : '',
        pathname : '/*/image/upload/**',
      },
      {
        protocol : 'http',
        hostname : 'localhost',
        port     : '1337',
        pathname : '/uploads/**',
      },
    ],
  },
  // Pino must stay unbundled or the bundler rewrites the thread-stream worker
  // path and the file/pretty transports fail to boot.
  serverExternalPackages : ['pino', 'pino-pretty', 'thread-stream'],
}

const withNextIntl = createNextIntlPlugin( './i18n/request.tsx' )
export default withBundleAnalyzer( withPWA( withNextIntl( nextConfig ) ) )
