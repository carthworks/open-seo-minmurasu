import type { VibecodeChoice } from '@shared/vibecode'

export type ChoiceField = 'tool' | 'stack' | 'format'

export interface ChoiceGroupProps {
	field: ChoiceField
	legend: string
	value: string
	choices: VibecodeChoice<string>[]
	onChange: (field: ChoiceField, value: string) => void
}
