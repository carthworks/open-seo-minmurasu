import type { VibecodeToggle } from '@shared/vibecode'

export interface ToggleInfo {
	key: VibecodeToggle
	label: string
	hint: string
}

export interface ToggleRowProps {
	toggle: ToggleInfo
	checked: boolean
	onChange: (key: VibecodeToggle, value: boolean) => void
}
