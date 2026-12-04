type TrackParams = Record<string, string | number>

type AnalyticsWindow = Window & {
	gtag?: (command: 'event', name: string, params: TrackParams) => void
	dataLayer?: Record<string, unknown>[]
}

/**
 * Sends an event to GA4 (gtag) or Google Tag Manager (dataLayer) when either is on the page, and
 * does nothing otherwise, so callers never need to check.
 */
export const trackEvent = (name: string, params: TrackParams = {}) => {
	if (typeof window === 'undefined') {
		return
	}

	const analytics = window as AnalyticsWindow
	if (typeof analytics.gtag === 'function') {
		analytics.gtag('event', name, params)

		return
	}

	analytics.dataLayer?.push({ event: name, ...params })
}
