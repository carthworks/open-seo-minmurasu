import type { NextConfig } from 'next'
import pkg from './package.json'

const nextConfig: NextConfig = {
	output: process.env.VERCEL ? undefined : 'standalone',
	poweredByHeader: false,
	compress: true,
	images: {
		formats: ['image/avif', 'image/webp']
	},
	env: { OPENSEO_VERSION: pkg.version },
	experimental: {
		agentUpgrade: 'security'
	},
	async headers() {
		return [
			{
				// Pages may only be framed by OpenSEO itself.
				source: '/(.*)',
				headers: [
					{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },
					{ key: 'X-Content-Type-Options', value: 'nosniff' },
					{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }
				]
			},
			{
				source: '/brand/(.*)',
				headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
			}
		]
	}
}

export default nextConfig
