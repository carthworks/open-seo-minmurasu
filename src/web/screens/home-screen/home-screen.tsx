import { CATEGORIES } from '@shared/grades'
import { BusinessPlans } from '@web/components/business-plans'
import { CategoryTile } from '@web/components/category-tile'
import Link from 'next/link'
import { memo } from 'react'
import { AuditForm } from './components/audit-form'
import { LinkIntelligence } from './components/link-intelligence'
import { RecentAudits } from './components/recent-audits'
import type { HomeScreenProps } from './home-screen.types'

const HomeScreen = (props: HomeScreenProps) => {
	const {
		recent,
		now,
		pagespeedEnabled,
		brandName = 'MIN MURASU',
		contactPhone = '9486772206'
	} = props

	return (
		<div className="home">
			<section className="home-hero">
				<div className="home-hero-copy">
					<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
						<img
							src="/brand/min-murasu-logo.png"
							alt={brandName}
							width={40}
							height={40}
							style={{
								borderRadius: 10,
								background: '#fff',
								padding: 4,
								border: '1px solid var(--line)',
								objectFit: 'contain'
							}}
						/>
						<span className="eyebrow">
							Murasu Score · By {brandName}
						</span>
					</div>
					<h1>
						Check your <span className="highlight">Murasu Score</span>
					</h1>
					<p className="home-lede">
						Free SEO &amp; AI Search Audit by {brandName} (Drumbeat SEO). Grade 12
						areas — technical SEO, speed, security, AI search, analytics, and CRO &amp;
						lead capture.
					</p>
					<a href="#checks-title" className="home-hero-spotlight">
						<div className="home-hero-spotlight-badge" aria-hidden="true">
							<span className="home-hero-spotlight-num mono">95</span>
							<span className="home-hero-spotlight-unit">CHECKS</span>
						</div>
						<div className="home-hero-spotlight-body">
							<div className="home-hero-spotlight-title">
								Comprehensive 12-Area Audits
							</div>
							<p>
								95 automated diagnostic checks evaluated in seconds, weighted
								into one unified grade.
							</p>
						</div>
					</a>
					<div className="home-hero-pills">
						<span className="chip">Instant Scoring</span>
						<span className="chip">Branded PDF Export</span>
						<span className="chip">AI &amp; CRO Ready</span>
					</div>
				</div>
				<AuditForm pagespeedEnabled={pagespeedEnabled} brandName={brandName} />
			</section>

			<section className="home-section" aria-labelledby="features-title">
				<div className="home-section-head">
					<h2 id="features-title">What&apos;s New &amp; Quick Tools</h2>
					<p className="muted">
						Explore the AI prompt generator, live SEO utilities, and optimization roadmaps.
					</p>
				</div>
				<div className="home-features-grid">
					<div className="home-feature-card home-feature-card--highlight">
						<span className="home-feature-badge">✨ New Feature</span>
						<span className="home-feature-icon" aria-hidden="true">⚡</span>
						<div>
							<h3>VibeCode Prompt Generator</h3>
							<p>
								Run an audit and get a ready-to-run prompt compiling all failed checks and recommended improvements. Feed it directly into Cursor, Claude Code, v0, or Antigravity to auto-fix your codebase.
							</p>
						</div>
					</div>
					<Link href="/analytics" className="home-feature-card">
						<span className="home-feature-icon" aria-hidden="true">📊</span>
						<div>
							<h3>Analytics &amp; Tracking Scanner</h3>
							<p>Detect GA4, GTM, Meta Pixel, Google Ads, Clarity, Hotjar, TikTok, LinkedIn, and consent signals with IDs and status.</p>
						</div>
						<span className="home-feature-arrow" aria-hidden="true">→</span>
					</Link>
					<Link href="/cro" className="home-feature-card">
						<span className="home-feature-icon" aria-hidden="true">🎯</span>
						<div>
							<h3>CRO &amp; Lead Capture Scanner</h3>
							<p>Audit CTAs, lead form friction, click-to-call &amp; WhatsApp links, live chat widgets, and social proof signals.</p>
						</div>
						<span className="home-feature-arrow" aria-hidden="true">→</span>
					</Link>
					<Link href="/llm-visibility" className="home-feature-card">
						<span className="home-feature-icon" aria-hidden="true">🤖</span>
						<div>
							<h3>LLM Visibility Scanner</h3>
							<p>See how ChatGPT, Gemini, and Claude answer for your brand, cite your domain, and position your business.</p>
						</div>
						<span className="home-feature-arrow" aria-hidden="true">→</span>
					</Link>
					<Link href="/tools" className="home-feature-card">
						<span className="home-feature-icon" aria-hidden="true">🛠️</span>
						<div>
							<h3>Live SEO Utilities</h3>
							<p>SERP Simulator with character counters, Schema JSON-LD generator, and AI crawler directives for robots.txt.</p>
						</div>
						<span className="home-feature-arrow" aria-hidden="true">→</span>
					</Link>
					<Link href="/checklist" className="home-feature-card">
						<span className="home-feature-icon" aria-hidden="true">📋</span>
						<div>
							<h3>2027 SEO Checklist</h3>
							<p>Interactive 18-point roadmap covering Technical, Local, AI Search, Speed, and WCAG with progress tracking.</p>
						</div>
						<span className="home-feature-arrow" aria-hidden="true">→</span>
					</Link>
				</div>
			</section>

			<section className="home-section" aria-labelledby="checks-title">
				<div className="home-section-head">
					<h2 id="checks-title">Twelve areas, one grade</h2>
					<p className="muted">
						Each area gets its own score, weighted by how much it matters for search.
					</p>
				</div>
				<ul className="category-grid">
					{CATEGORIES.map((category) => (
						<li key={category.id} className="category-card">
							<CategoryTile category={category.id} size={32} />
							<div>
								<h3>{category.name}</h3>
								<p>{category.description}</p>
							</div>
							<span className="category-card-weight mono">{category.weight}%</span>
						</li>
					))}
				</ul>
			</section>

			<section className="home-section" aria-labelledby="plans-title">
				<div className="home-section-head home-section-head--row">
					<div>
						<h2 id="plans-title">Start free. Go as deep as you need.</h2>
						<p className="muted">
							The Murasu Score is free forever. When you want expert help, choose how far
							you&apos;d like us to take it.
						</p>
					</div>
					<Link className="button button--quiet button--small" href="/pricing">
						See full plan details →
					</Link>
				</div>
				<BusinessPlans contactPhone={contactPhone} />
				<p className="pricing-agency-link">
					Agency or freelancer? <Link href="/pricing?for=agencies">See scan credits →</Link>
				</p>
			</section>

			{recent.length > 0 && <LinkIntelligence recentReports={recent} />}

			{recent.length > 0 && (
				<section className="home-section" aria-labelledby="recent-title">
					<div className="home-section-head home-section-head--row">
						<h2 id="recent-title">Recent audits</h2>
						<Link className="button button--quiet button--small" href="/history">
							See all
						</Link>
					</div>
					<RecentAudits reports={recent} now={now} />
				</section>
			)}
		</div>
	)
}

export default memo(HomeScreen)
