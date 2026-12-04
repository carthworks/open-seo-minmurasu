import type { VibecodeChoice } from '@shared/vibecode'
import type { ChoiceField } from '@web/screens/vibecode-builder-screen/components/choice-group/choice-group.types'

export interface ChoiceOptionProps {
	field: ChoiceField
	choice: VibecodeChoice<string>
	checked: boolean
	onChange: (field: ChoiceField, value: string) => void
}
