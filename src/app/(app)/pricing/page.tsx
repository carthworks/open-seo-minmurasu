import type { Metadata } from 'next'
import { getPublicSettings } from '@server/settings'
import type { PricingAudience } from '@shared/pricing'
import { PricingScreen } from '@web/screens/pricing-screen'

const DESCRIPTION =
	'Free Murasu Score, a Full SEO & AI Search Audit from ₹2,999, done-for-you fixes, and scan credits for agencies and freelancers.'

export const metadata: Metadata = {
	title: 'Pricing: SEO & AI Search Audit',
	description: DESCRIPTION,
	alternates: { canonical: '/pricing' },
	openGraph: {
		title: 'Pricing · Murasu Score by MIN MURASU',
		description: DESCRIPTION,
		url: '/pricing',
		type: 'website'
	}
}

const PricingPage = async (props: PageProps<'/pricing'>) => {
	const { searchParams } = props

	const [settings, params] = await Promise.all([getPublicSettings(), searchParams])
	const audience: PricingAudience = params.for === 'agencies' ? 'agencies' : 'businesses'

	return (
		<PricingScreen
			initialAudience={audience}
			contactPhone={settings.contactPhone || '9486772206'}
			contactEmail={settings.contactEmail || 'minmurasu.digital@gmail.com'}
		/>
	)
}

export default PricingPage
