import { memo } from 'react'
import { BUSINESS_PLANS } from '@shared/pricing'
import { PlanCard } from './components/plan-card'
import type { BusinessPlansProps } from './business-plans.types'

/** The three business tiers: free score, full audit and fix package. */
const BusinessPlans = (props: BusinessPlansProps) => {
	const { contactPhone } = props

	return (
		<div className="plans-grid">
			{BUSINESS_PLANS.map((plan) => (
				<PlanCard key={plan.id} plan={plan} contactPhone={contactPhone} />
			))}
		</div>
	)
}

export default memo(BusinessPlans)
