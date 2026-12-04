import type { PricingAudience } from '@shared/pricing'
import type { AudienceOption } from '@web/screens/pricing-screen/pricing-screen.types'

export interface AudienceTabProps {
	option: AudienceOption
	selected: boolean
	onSelect: (audience: PricingAudience) => void
}
