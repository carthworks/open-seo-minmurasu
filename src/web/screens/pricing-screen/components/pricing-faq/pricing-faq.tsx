import { memo } from 'react'
import type { PricingFaqProps } from './pricing-faq.types'

const PricingFaq = (props: PricingFaqProps) => {
	const { title, items } = props

	return (
		<section className="pricing-section">
			<div className="pricing-section-head">
				<h2>{title}</h2>
			</div>
			<div className="pricing-faq">
				{items.map((item) => (
					<details key={item.question} className="pricing-faq-item">
						<summary>{item.question}</summary>
						<p>{item.answer}</p>
					</details>
				))}
			</div>
		</section>
	)
}

export default memo(PricingFaq)
