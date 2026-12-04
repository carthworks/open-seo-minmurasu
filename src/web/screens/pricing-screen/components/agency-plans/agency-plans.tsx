import { memo } from 'react'
import {
	AGENCY_STEPS,
	AGENCY_WAITLIST_MESSAGE,
	CREDIT_PACKS,
	CREDIT_UNLOCKS,
	whatsappLink
} from '@shared/pricing'
import { TrackedLink } from '@web/components/tracked-link'
import { CreditPackCard } from './components/credit-pack-card'
import type { AgencyPlansProps } from './agency-plans.types'

const AgencyPlans = (props: AgencyPlansProps) => {
	const { contactPhone } = props

	return (
		<>
			<section className="pricing-section agency-intro" aria-labelledby="agency-title">
				<div>
					<h2 id="agency-title">Run Murasu audits for your clients</h2>
					<p className="muted">
						Win more web, SEO and marketing clients with instant, branded audit reports.
						Buy credits; they never expire.
					</p>
				</div>
				<div className="agency-unlocks">
					<span className="agency-unlocks-title">What 1 credit unlocks</span>
					<ul>
						{CREDIT_UNLOCKS.map((item) => (
							<li key={item}>
								<span className="plan-check" aria-hidden="true">
									✓
								</span>
								<span>{item}</span>
							</li>
						))}
					</ul>
					<p className="pricing-fine-print">
						The free grade and top issues stay free for everyone.
					</p>
				</div>
			</section>

			<div className="plans-grid">
				{CREDIT_PACKS.map((pack) => (
					<CreditPackCard key={pack.id} pack={pack} contactPhone={contactPhone} />
				))}
			</div>

			<div className="agency-soon">
				<div>
					<span className="plan-badge plan-badge--muted">Coming soon</span>
					<h3>Agency Pro subscription</h3>
					<p className="muted">
						Unlimited scans, your own logo on reports (white-label), bulk scans and API
						access.
					</p>
				</div>
				<TrackedLink
					href={whatsappLink(contactPhone, AGENCY_WAITLIST_MESSAGE)}
					event="agency_waitlist_click"
					external
					className="button"
				>
					Join the waitlist
				</TrackedLink>
			</div>

			<section className="pricing-section" aria-labelledby="agency-steps-title">
				<div className="pricing-section-head">
					<h2 id="agency-steps-title">How it works</h2>
				</div>
				<ol className="agency-steps">
					{AGENCY_STEPS.map((step, index) => (
						<li key={step}>
							<span className="agency-step-num mono">{index + 1}</span>
							<span>{step}</span>
						</li>
					))}
				</ol>
			</section>
		</>
	)
}

export default memo(AgencyPlans)
