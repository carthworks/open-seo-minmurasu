import { formatInr, whatsappLink, type BusinessPlan } from '@shared/pricing'

/** Where a plan's CTA goes: its own page, or a WhatsApp chat with its message. */
export const planHref = (plan: BusinessPlan, contactPhone: string): string =>
	plan.cta.href ?? whatsappLink(contactPhone, plan.cta.whatsappMessage ?? '')

export const planPrice = (plan: BusinessPlan): string =>
	typeof plan.price === 'number' ? formatInr(plan.price) : plan.price
