import type { ReactNode } from 'react'

export interface TrackedLinkProps {
	href: string
	/** Analytics event fired on click. */
	event: string
	eventParams?: Record<string, string | number>
	className?: string
	/** Opens in a new tab. Use for WhatsApp and other external links. */
	external?: boolean
	ariaLabel?: string
	children: ReactNode
}
