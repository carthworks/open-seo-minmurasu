import { memo } from 'react'
import { TrackedLink } from '@web/components/tracked-link'
import { planHref, planPrice } from './plan-card.utils'
import type { PlanCardProps } from './plan-card.types'

const PlanCard = (props: PlanCardProps) => {
	const { plan, contactPhone } = props

	const external = !plan.cta.href

	return (
		<article
			className={`plan-card${plan.highlight ? ' plan-card--highlight' : ''}`}
			aria-labelledby={`plan-${plan.id}-name`}
		>
			<div className="plan-card-top">
				<span className="plan-eyebrow">{plan.eyebrow}</span>
				{plan.badge && <span className="plan-badge">{plan.badge}</span>}
			</div>
			<h3 id={`plan-${plan.id}-name`} className="plan-name">
				{plan.name}
			</h3>
			<p className="plan-price">
				{plan.pricePrefix && <span className="plan-price-prefix">{plan.pricePrefix} </span>}
				<span className="plan-price-amount">{planPrice(plan)}</span>
				{plan.priceSuffix && <span className="plan-price-suffix"> {plan.priceSuffix}</span>}
			</p>
			<ul className="plan-features">
				{plan.features.map((feature) => (
					<li key={feature}>
						<span className="plan-check" aria-hidden="true">
							✓
						</span>
						<span>{feature}</span>
					</li>
				))}
			</ul>
			{plan.note && <p className="plan-note">{plan.note}</p>}
			<TrackedLink
				href={planHref(plan, contactPhone)}
				event={plan.cta.event}
				external={external}
				className={`button ${plan.highlight ? 'button--accent' : 'button--primary'} plan-cta`}
			>
				{plan.cta.label}
			</TrackedLink>
		</article>
	)
}

export default memo(PlanCard)
