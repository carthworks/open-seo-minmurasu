import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPublicSettings } from '@server/settings'
import { getReport } from '@server/store'
import { VibecodeBuilderScreen } from '@web/screens/vibecode-builder-screen'

export async function generateMetadata(props: PageProps<'/report/[id]/prompt'>): Promise<Metadata> {
	const { params } = props

	const report = await getReport((await params).id)
	if (!report) return { title: 'Report not found' }

	return {
		title: `VibeCode prompt builder: ${report.domain}`,
		description: `Pick the issues from ${report.domain}'s audit and build a fix prompt for Cursor, Claude Code, v0, Lovable or Antigravity.`,
		robots: { index: false }
	}
}

const VibecodePromptPage = async (props: PageProps<'/report/[id]/prompt'>) => {
	const { params } = props

	const [report, settings] = await Promise.all([
		getReport((await params).id),
		getPublicSettings()
	])
	if (!report) notFound()

	return (
		<VibecodeBuilderScreen
			report={report}
			brandName={settings.brandName}
			brandLogo={settings.brandLogo}
			defaultStack={settings.vibecodeTargetStack}
		/>
	)
}

export default VibecodePromptPage
