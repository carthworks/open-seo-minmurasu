import { PRIORITY_RANK } from '@shared/grades'
import type { Settings } from '@shared/settings'
import type { AuditReport } from '@shared/types'
import { emailReady, sendRawEmail } from './email'

function esc(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
}

function topFindings(report: AuditReport, limit = 4) {
	return report.checks
		.filter((c) => c.status === 'fail' || c.status === 'warn')
		.sort((a, b) => {
			if (a.status !== b.status) return a.status === 'fail' ? -1 : 1

			return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
		})
		.slice(0, limit)
}

export interface LeadNewsletterPayload {
	subject: string
	text: string
	html: string
}

/** Builds a professional branded Murasu Score audit summary + digital marketing pitch email. */
export function buildLeadNewsletter(
	report: AuditReport,
	settings: Settings
): LeadNewsletterPayload {
	const client = report.client
	const name = client?.fullName || 'there'
	const brand = settings.brandName || 'MIN MURASU'
	const findings = topFindings(report, 4)
	const baseAppUrl = (settings.appUrl || '').replace(/\/+$/, '')
	const reportUrl = baseAppUrl ? `${baseAppUrl}/report/${report.id}` : ''
	const waDigits = (settings.contactPhone || '').replace(/[^\d]/g, '')
	const waUrl = waDigits
		? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}?text=${encodeURIComponent(`Hi ${brand}, I just received my Murasu Score (${report.grade} · ${report.score}/100) for ${report.domain} and want to discuss growing our Google & AI visibility.`)}`
		: settings.ctaUrl || 'https://www.minmurasu.digital/'

	const subject = `Your Murasu Score for ${report.domain}: ${report.grade} (${report.score}/100) — Google & AI Visibility Roadmap`

	const findingsText = findings.length
		? findings.map((f, i) => `${i + 1}. [${f.status.toUpperCase()}] ${f.title}: ${f.summary}`).join('\n')
		: 'All core technical checks passed — great foundation for scaling Google & AI search growth.'

	const text = [
		`Hi ${name},`,
		'',
		`Thank you for checking your Murasu Score for ${report.finalUrl}.`,
		`Overall Score: ${report.score}/100 (Grade ${report.grade})`,
		client?.priority ? `Primary Focus: ${client.priority}` : '',
		'',
		'Key Opportunities Found:',
		findingsText,
		'',
		`How ${brand} Can Help You Grow:`,
		'- Fix Technical & On-Page SEO: Resolve priority errors, speed bottlenecks, and schema gaps to win Page-1 Google rankings.',
		'- Boost AI Search Visibility (ChatGPT, Gemini & Claude): Optimize /llms.txt, structured data, and brand authority so AI models cite and recommend your business.',
		'- Full-Funnel Digital Marketing & CRO: Clean GA4/Meta Pixel tracking, high-converting landing pages, WhatsApp lead automation, and ROI-driven Paid Ads.',
		'',
		reportUrl ? `View your full interactive report: ${reportUrl}` : '',
		`Book a free strategy call / WhatsApp: ${waUrl}`,
		settings.contactPhone ? `Phone: ${settings.contactPhone}` : '',
		settings.contactEmail ? `Email: ${settings.contactEmail}` : '',
		'',
		`Warm regards,`,
		`${brand} · ${settings.reportFooter || 'Turn Digital Attention Into Business Growth'}`
	]
		.filter(Boolean)
		.join('\n')

	const findingsHtml = findings.length
		? findings
				.map((f) => {
					const badgeColor = f.status === 'fail' ? '#d8344d' : '#d99100'
					const badgeText = f.status === 'fail' ? 'Critical' : 'Needs Work'

					return `<tr>
						<td style="padding:10px 12px;border-bottom:1px solid #e6eaf0;font-size:13.5px;color:#1b2434;">
							<span style="display:inline-block;padding:2px 8px;border-radius:999px;background:${badgeColor};color:#ffffff;font-size:11px;font-weight:700;margin-right:8px;">${badgeText}</span>
							<strong>${esc(f.title)}</strong>
							<div style="margin-top:4px;color:#4a5568;font-size:13px;">${esc(f.summary)}</div>
						</td>
					</tr>`
				})
				.join('')
		: `<tr><td style="padding:12px;color:#13935a;font-size:13.5px;">Your site passed the core automated checks — ready to scale traffic, AI citations, and lead generation.</td></tr>`

	const html = `<!doctype html>
<html>
<body style="margin:0;padding:24px 12px;background:#eef1f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0b1220;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dfe4ec;">
    <tr>
      <td style="padding:24px 28px;background:linear-gradient(135deg,#0d2444 0%,#16346a 100%);color:#ffffff;">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#f28c28;">Murasu Score · Free SEO &amp; AI Search Audit</div>
        <h1 style="margin:8px 0 4px;font-size:24px;line-height:1.25;">${esc(report.domain)}</h1>
        <p style="margin:0;font-size:13.5px;opacity:0.85;">Prepared for ${esc(name)}${client?.company ? ` (${esc(client.company)})` : ''} by ${esc(brand)}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f8fb;border:1px solid #e2e6ed;border-radius:10px;margin-bottom:20px;">
          <tr>
            <td style="padding:16px 20px;">
              <div style="font-size:12px;color:#5b6b85;font-weight:600;text-transform:uppercase;">Overall Murasu Score</div>
              <div style="margin-top:4px;font-size:28px;font-weight:800;color:#0d2444;">
                <span style="display:inline-block;padding:2px 12px;border-radius:8px;background:#f28c28;color:#ffffff;margin-right:8px;">${esc(report.grade)}</span>
                ${report.score}/100
              </div>
            </td>
          </tr>
        </table>

        <h2 style="margin:0 0 10px;font-size:16px;color:#0d2444;">Top Priority Fixes Discovered</h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e6eaf0;border-radius:10px;margin-bottom:22px;">
          ${findingsHtml}
        </table>

        <h2 style="margin:0 0 10px;font-size:16px;color:#0d2444;">How ${esc(brand)} Turns This Into Revenue</h2>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#3b4557;">
          A diagnostic score is just step one. Our team fixes technical blockers and builds a complete growth engine across Google Search and AI answer engines:
        </p>
        <ul style="margin:0 0 22px;padding-left:18px;font-size:13.5px;line-height:1.65;color:#2b3545;">
          <li><strong>Fix &amp; Rank on Google:</strong> Resolve technical SEO, Core Web Vitals, schema markup, and high-intent keyword gaps.</li>
          <li><strong>AI Search Visibility (ChatGPT, Gemini &amp; Claude):</strong> Optimize <code>/llms.txt</code>, entity authority, and structured data so AI assistants cite and recommend your brand.</li>
          <li><strong>CRO, Tracking &amp; Digital Marketing:</strong> Clean GA4/Meta Pixel attribution, higher-converting landing pages, WhatsApp lead capture, and ROI-focused Paid Ads.</li>
        </ul>

        <table role="presentation" cellspacing="0" cellpadding="0" style="margin-bottom:18px;">
          <tr>
            ${
							reportUrl
								? `<td style="padding-right:10px;"><a href="${esc(reportUrl)}" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#0d2444;color:#ffffff;text-decoration:none;font-weight:700;font-size:13.5px;">View Full Report</a></td>`
								: ''
						}
            <td><a href="${esc(waUrl)}" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#f28c28;color:#ffffff;text-decoration:none;font-weight:700;font-size:13.5px;">Fix My Site &amp; Grow Visibility →</a></td>
          </tr>
        </table>

        <p style="margin:0;font-size:12.5px;color:#697386;border-top:1px solid #e6eaf0;padding-top:14px;">
          ${esc(brand)}${settings.contactPhone ? ` · 📞 ${esc(settings.contactPhone)}` : ''}${settings.contactEmail ? ` · ✉️ ${esc(settings.contactEmail)}` : ''}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`

	return { subject, text, html }
}

/** Sends the branded audit newsletter & pitch email to the collected client email when SMTP is ready. */
export async function sendLeadNewsletter(report: AuditReport, settings: Settings): Promise<boolean> {
	const to = report.client?.email?.trim()
	if (!to || !emailReady()) return false
	const payload = buildLeadNewsletter(report, settings)
	await sendRawEmail({
		to,
		replyTo: settings.contactEmail || undefined,
		...payload
	})

	return true
}
