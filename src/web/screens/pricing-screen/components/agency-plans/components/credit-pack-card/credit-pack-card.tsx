import { memo } from 'react'
import { formatInr, getPurchaseAction, pricePerReport } from '@shared/pricing'
import { TrackedLink } from '@web/components/tracked-link'
import type { CreditPackCardProps } from './credit-pack-card.types'

const CreditPackCard = (props: CreditPackCardProps) => {
	const { pack, contactPhone } = props

	const action = getPurchaseAction(pack, contactPhone)
	const highlight = Boolean(pack.badge)

	return (
		<article
			className={`plan-card${highlight ? ' plan-card--highlight' : ''}`}
			aria-labelledby={`pack-${pack.id}-name`}
		>
			<div className="plan-card-top">
				<span className="plan-eyebrow">{pack.credits} credits</span>
				{pack.badge && <span className="plan-badge">{pack.badge}</span>}
			</div>
			<h3 id={`pack-${pack.id}-name`} className="plan-name">
				{pack.name}
			</h3>
			<p className="plan-price">
				<span className="plan-price-amount">{formatInr(pack.priceInr)}</span>
				<span className="plan-price-suffix">
					{' '}
					· {formatInr(pricePerReport(pack))} / report
				</span>
			</p>
			<ul className="plan-features">
				<li>
					<span className="plan-check" aria-hidden="true">
						✓
					</span>
					<span>Good for: {pack.audience}</span>
				</li>
				<li>
					<span className="plan-check" aria-hidden="true">
						✓
					</span>
					<span>Credits never expire</span>
				</li>
			</ul>
			<TrackedLink
				href={action.href}
				event="credits_cta_click"
				eventParams={{ pack: pack.id }}
				external={action.kind === 'whatsapp'}
				className={`button ${highlight ? 'button--accent' : 'button--primary'} plan-cta`}
			>
				Buy via WhatsApp
			</TrackedLink>
		</article>
	)
}

export default memo(CreditPackCard)
