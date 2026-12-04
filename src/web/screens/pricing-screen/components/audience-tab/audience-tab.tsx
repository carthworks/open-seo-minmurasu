import { memo } from 'react'
import type { AudienceTabProps } from './audience-tab.types'

const AudienceTab = (props: AudienceTabProps) => {
	const { option, selected, onSelect } = props

	return (
		<button
			type="button"
			role="tab"
			id={`pricing-tab-${option.id}`}
			aria-selected={selected}
			aria-controls={`pricing-panel-${option.id}`}
			tabIndex={selected ? 0 : -1}
			className={`pricing-tab${selected ? ' is-active' : ''}`}
			onClick={() => onSelect(option.id)}
		>
			{option.label}
		</button>
	)
}

export default memo(AudienceTab)
