import { memo } from 'react'
import type { ToggleRowProps } from './toggle-row.types'

const ToggleRow = (props: ToggleRowProps) => {
	const { toggle, checked, onChange } = props

	return (
		<label className="vb-toggle">
			<input
				type="checkbox"
				checked={checked}
				onChange={(e) => onChange(toggle.key, e.currentTarget.checked)}
			/>
			<span>
				<span className="vb-toggle-label">{toggle.label}</span>
				<span className="vb-toggle-hint">{toggle.hint}</span>
			</span>
		</label>
	)
}

export default memo(ToggleRow)
