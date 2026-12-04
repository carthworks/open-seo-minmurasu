import { memo } from 'react'
import { MONTHLY_PLANS, MONTHLY_PLANS_MESSAGE, whatsappLink } from '@shared/pricing'
import { TrackedLink } from '@web/components/tracked-link'
import type { MonthlyPlansProps } from './monthly-plans.types'

const MonthlyPlans = (props: MonthlyPlansProps) => {
	const { contactPhone } = props

	return (
		<section className="pricing-section" aria-labelledby="monthly-plans-title">
			<div className="pricing-section-head">
				<div>
					<h2 id="monthly-plans-title">Monthly growth plans</h2>
					<p className="muted">Quote after a free call.</p>
				</div>
				<TrackedLink
					href={whatsappLink(contactPhone, MONTHLY_PLANS_MESSAGE)}
					event="pricing_cta_monthly"
					external
					className="button button--primary button--small"
				>
					Book a free 30-min call
				</TrackedLink>
			</div>
			<ul className="monthly-grid">
				{MONTHLY_PLANS.map((plan) => (
					<li key={plan.id} className="monthly-card">
						<h3>{plan.name}</h3>
						<p>{plan.description}</p>
					</li>
				))}
			</ul>
			<p className="pricing-fine-print">
				Minimum 3-month engagement: SEO and AI search results build over time.
			</p>
		</section>
	)
}

export default memo(MonthlyPlans)
