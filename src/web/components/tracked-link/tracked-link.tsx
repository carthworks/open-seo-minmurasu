'use client'

import Link from 'next/link'
import { memo } from 'react'
import { trackEvent } from '@web/lib/track'
import type { TrackedLinkProps } from './tracked-link.types'

/** A link that reports a click to analytics before it navigates. */
const TrackedLink = (props: TrackedLinkProps) => {
	const { href, event, eventParams, className, external = false, ariaLabel, children } = props

	if (external) {
		return (
			<a
				href={href}
				className={className}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={ariaLabel}
				onClick={() => trackEvent(event, eventParams)}
			>
				{children}
			</a>
		)
	}

	return (
		<Link
			href={href}
			className={className}
			aria-label={ariaLabel}
			onClick={() => trackEvent(event, eventParams)}
		>
			{children}
		</Link>
	)
}

export default memo(TrackedLink)
