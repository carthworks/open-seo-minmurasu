import type { CategoryId } from '@shared/types'
import type { FindingGroupData } from '@web/screens/vibecode-builder-screen/vibecode-builder-screen.types'

export interface FindingGroupProps {
	group: FindingGroupData
	selected: Set<string>
	onToggle: (id: string) => void
	onToggleGroup: (category: CategoryId, select: boolean) => void
}
