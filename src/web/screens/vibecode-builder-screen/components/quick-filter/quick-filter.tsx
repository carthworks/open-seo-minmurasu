import { memo } from 'react'
import type { QuickFilterProps } from './quick-filter.types'

const QuickFilter = (props: QuickFilterProps) => {
	const { filter, onSelect } = props

	return (
		<button
			type="button"
			className="button button--quiet button--small"
			onClick={() => onSelect(filter.id)}
		>
			{filter.label}
		</button>
	)
}

export default memo(QuickFilter)
