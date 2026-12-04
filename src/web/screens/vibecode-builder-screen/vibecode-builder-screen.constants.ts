import type { QuickFilterInfo } from './vibecode-builder-screen.types'

export const QUICK_FILTERS: QuickFilterInfo[] = [
	{ id: 'all', label: 'All issues' },
	{ id: 'failed', label: 'Failed only' },
	{ id: 'high', label: 'High priority' },
	{ id: 'none', label: 'Clear' }
]

/** Where the tool, stack, format and switches are remembered between visits. */
export const OPTIONS_STORAGE_KEY = 'murasu.vibecode.options'
