import { memo } from 'react'
import type { ChoiceOptionProps } from './choice-option.types'

const ChoiceOption = (props: ChoiceOptionProps) => {
	const { field, choice, checked, onChange } = props

	return (
		<label className={`vb-choice${checked ? ' is-checked' : ''}`}>
			<input
				type="radio"
				name={`vb-${field}`}
				value={choice.value}
				checked={checked}
				onChange={() => onChange(field, choice.value)}
			/>
			<span className="vb-choice-label">{choice.label}</span>
			<span className="vb-choice-hint">{choice.hint}</span>
		</label>
	)
}

export default memo(ChoiceOption)
