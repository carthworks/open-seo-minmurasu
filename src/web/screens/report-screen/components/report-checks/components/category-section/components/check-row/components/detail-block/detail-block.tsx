import { memo } from 'react'
import { formatNumber } from '@shared/format'
import type { DetailBlockProps } from './detail-block.types'

function parseNumericValue(raw: string): number | null {
	const cleaned = raw.replace(/,/g, '').trim()
	const match = cleaned.match(/^([\d.]+)\s*(ms|s)?/i)
	if (!match) return null
	const num = Number(match[1])
	if (!Number.isFinite(num)) return null
	if (match[2]?.toLowerCase() === 's') return num * 1000

	return num
}

function metricThresholds(label: string): { good: number; poor: number; ticks: [string, string] } | null {
	const l = label.toLowerCase()
	if (l.includes('lcp') || l.includes('largest contentful')) {
		return { good: 2500, poor: 4000, ticks: ['2.5s', '4.0s'] }
	}
	if (l.includes('fcp') || l.includes('first contentful')) {
		return { good: 1800, poor: 3000, ticks: ['1.8s', '3.0s'] }
	}
	if (l.includes('inp') || l.includes('interaction to next')) {
		return { good: 200, poor: 500, ticks: ['200ms', '500ms'] }
	}
	if (l.includes('cls') || l.includes('layout shift')) {
		return { good: 0.1, poor: 0.25, ticks: ['0.1', '0.25'] }
	}
	if (l.includes('ttfb') || l.includes('time to first byte')) {
		return { good: 800, poor: 1800, ticks: ['0.8s', '1.8s'] }
	}
	if (l.includes('tbt') || l.includes('total blocking')) {
		return { good: 200, poor: 600, ticks: ['200ms', '600ms'] }
	}
	if (l.includes('speed index')) {
		return { good: 3400, poor: 5800, ticks: ['3.4s', '5.8s'] }
	}

	return null
}

function metricPinPercent(label: string, value: string, tone?: string): number {
	const thresholds = metricThresholds(label)
	const num = thresholds ? parseNumericValue(value) : null
	if (thresholds && num !== null) {
		const { good, poor } = thresholds
		if (num <= good) return Math.max(4, Math.min(31, (num / good) * 33.3))
		if (num <= poor) return 33.3 + ((num - good) / (poor - good)) * 33.3

		return Math.min(96, 66.6 + Math.min(1, (num - poor) / poor) * 30)
	}
	if (tone === 'pass') return 16
	if (tone === 'warn') return 50

	return 84
}

/** The evidence behind a check: a list, a table, a preview, screenshots… */
const DetailBlock = (props: DetailBlockProps) => {
	const { detail } = props

	switch (detail.kind) {
		case 'list':
			return (
				<div className="detail">
					<ul className="detail-list">
						{detail.items.map((item, i) => (
							<li key={i}>{item}</li>
						))}
					</ul>
					{detail.more && (
						<p className="detail-more muted">and {formatNumber(detail.more)} more</p>
					)}
				</div>
			)
		case 'table':
			return (
				<div className="detail detail-scroll">
					<table className="detail-table">
						<thead>
							<tr>
								{detail.columns.map((column) => (
									<th key={column}>{column}</th>
								))}
							</tr>
						</thead>
						<tbody>
							{detail.rows.map((row, i) => (
								<tr key={i}>
									{row.map((value, j) => (
										<td
											key={j}
											className={
												typeof value === 'number' ? 'mono' : undefined
											}
										>
											{value}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
					{detail.more && (
						<p className="detail-more muted">
							and {formatNumber(detail.more)} more rows
						</p>
					)}
				</div>
			)
		case 'kv':
			return (
				<dl className="detail detail-kv">
					{detail.items.map(([key, value]) => (
						<div key={key}>
							<dt>{key}</dt>
							<dd>{value}</dd>
						</div>
					))}
				</dl>
			)
		case 'code':
			return <pre className="detail detail-code">{detail.text}</pre>
		case 'serp':
			return (
				<div className="detail serp-preview">
					<span className="serp-url">{detail.url}</span>
					<span className="serp-title">{detail.title}</span>
					<span className="serp-description">{detail.description}</span>
				</div>
			)
		case 'social':
			return (
				<div className="detail social-card">
					{detail.image ? (
						// User content from the audited site.
						<img
							className="social-card-image"
							src={detail.image}
							alt=""
							loading="lazy"
						/>
					) : (
						<span className="social-card-image social-card-image--empty">No image</span>
					)}
					<span className="social-card-text">
						<span className="social-card-site">{detail.site}</span>
						<strong>{detail.title || 'No title'}</strong>
						<span>{detail.description || 'No description'}</span>
					</span>
				</div>
			)
		case 'screenshots':
			return (
				<div className="detail screenshots">
					{detail.items.map((shot) => (
						<figure
							key={shot.label}
							className={`screenshot screenshot--${shot.label.toLowerCase()}`}
						>
							<img
								src={shot.src}
								alt={`The page on a ${shot.label.toLowerCase()}`}
								loading="lazy"
							/>
							<figcaption className="muted">{shot.label}</figcaption>
						</figure>
					))}
				</div>
			)
		case 'tags':
			return (
				<ul className="detail tag-list">
					{detail.items.map((tag) => (
						<li
							key={tag.label}
							className={`chip${tag.tone ? ` chip--${tag.tone}` : ''}`}
						>
							{tag.label}
						</li>
					))}
				</ul>
			)
		case 'metrics':
			return (
				<dl className="detail metric-row metric-row--compact">
					{detail.items.map((metric) => {
						const thresholds = metricThresholds(metric.label)
						const showGauge = Boolean(metric.tone || thresholds)
						const pinPct = showGauge
							? metricPinPercent(metric.label, metric.value, metric.tone)
							: 0

						return (
							<div key={metric.label} className="metric">
								<dt>
									{metric.tone && (
										<span
											className={`metric-dot is-${metric.tone}`}
											aria-hidden="true"
										/>
									)}
									{metric.label}
								</dt>
								<dd className="mono">{metric.value}</dd>
								{showGauge && (
									<div className="metric-gauge" aria-hidden="true">
										<div className="metric-gauge-track">
											<span className="metric-gauge-seg is-pass" />
											<span className="metric-gauge-seg is-warn" />
											<span className="metric-gauge-seg is-fail" />
											<span
												className={`metric-gauge-pin is-${metric.tone ?? 'info'}`}
												style={{ left: `${pinPct}%` }}
											/>
										</div>
										{thresholds && (
											<div className="metric-gauge-ticks mono">
												<span>{thresholds.ticks[0]}</span>
												<span>{thresholds.ticks[1]}</span>
											</div>
										)}
									</div>
								)}
							</div>
						)
					})}
				</dl>
			)
		default:
			return null
	}
}

export default memo(DetailBlock)
