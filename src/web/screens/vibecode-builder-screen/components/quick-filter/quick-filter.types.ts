import type {
	QuickFilterId,
	QuickFilterInfo
} from '@web/screens/vibecode-builder-screen/vibecode-builder-screen.types'

export interface QuickFilterProps {
	filter: QuickFilterInfo
	onSelect: (filter: QuickFilterId) => void
}
