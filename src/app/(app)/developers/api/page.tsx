import type { Metadata } from 'next'
import { getSettings } from '@server/store'
import { ApiDocsScreen } from '@web/screens/api-docs-screen'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
	title: 'API Reference',
	description:
		'Developer API reference for Murasu Score: SEO audits, link intelligence, AI search visibility, XML sitemaps, and site crawling.'
}

const ApiDocsPage = async () => {
	const settings = await getSettings()
	const baseUrl = (settings.appUrl || 'https://open-seo-minmurasu.vercel.app').replace(/\/+$/, '')

	return <ApiDocsScreen baseUrl={baseUrl} />
}

export default ApiDocsPage
