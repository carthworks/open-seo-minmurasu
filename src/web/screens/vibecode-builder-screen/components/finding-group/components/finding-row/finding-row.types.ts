import type { CheckResult } from '@shared/types'

export interface FindingRowProps {
	check: CheckResult
	checked: boolean
	onToggle: (id: string) => void
}
