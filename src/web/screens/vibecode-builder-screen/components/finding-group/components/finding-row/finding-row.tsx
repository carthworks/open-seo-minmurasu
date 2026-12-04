import { memo } from 'react'
import type { FindingRowProps } from './finding-row.types'

const FindingRow = (props: FindingRowProps) => {
	const { check, checked, onToggle } = props

	return (
		<li>
			<label className={`vb-finding${checked ? ' is-checked' : ''}`}>
				<input type="checkbox" checked={checked} onChange={() => onToggle(check.id)} />
				<span className="vb-finding-body">
					<span className="vb-finding-title">{check.title}</span>
					<span className="vb-finding-summary">{check.summary}</span>
				</span>
				<span className="vb-finding-tags">
					<span className={`chip chip--${check.status === 'fail' ? 'fail' : 'warn'}`}>
						{check.status === 'fail' ? 'Failed' : 'Needs work'}
					</span>
					<span className={`vb-priority vb-priority--${check.priority}`}>
						{check.priority}
					</span>
				</span>
			</label>
		</li>
	)
}

export default memo(FindingRow)
