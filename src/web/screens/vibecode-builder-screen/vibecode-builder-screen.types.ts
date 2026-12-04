import type { VibecodeTargetStack } from '@shared/settings'
import type { AuditReport, CategoryId, CheckResult } from '@shared/types'

export interface VibecodeBuilderScreenProps {
	report: AuditReport
	brandName: string
	brandLogo?: string
	defaultStack: VibecodeTargetStack
}

export type QuickFilterId = 'all' | 'failed' | 'high' | 'none'

export interface QuickFilterInfo {
	id: QuickFilterId
	label: string
}

export interface FindingGroupData {
	category: CategoryId
	name: string
	checks: CheckResult[]
}
