import { memo } from 'react'
import { ChoiceOption } from './components/choice-option'
import type { ChoiceGroupProps } from './choice-group.types'

/** One question as a row of radio cards: the AI tool, the stack or the reply format. */
const ChoiceGroup = (props: ChoiceGroupProps) => {
	const { field, legend, value, choices, onChange } = props

	return (
		<fieldset className="vb-fieldset">
			<legend>{legend}</legend>
			<div className="vb-choices">
				{choices.map((choice) => (
					<ChoiceOption
						key={choice.value}
						field={field}
						choice={choice}
						checked={choice.value === value}
						onChange={onChange}
					/>
				))}
			</div>
		</fieldset>
	)
}

export default memo(ChoiceGroup)
