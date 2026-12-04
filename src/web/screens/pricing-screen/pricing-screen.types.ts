import type { PricingAudience } from '@shared/pricing'

export interface PricingScreenProps {
	initialAudience: PricingAudience
	contactPhone: string
	contactEmail: string
}

export interface AudienceOption {
	id: PricingAudience
	label: string
}
