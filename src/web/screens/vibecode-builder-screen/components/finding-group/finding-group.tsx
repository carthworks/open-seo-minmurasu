import { memo } from 'react'
import { CategoryTile } from '@web/components/category-tile'
import { FindingRow } from './components/finding-row'
import type { FindingGroupProps } from './finding-group.types'

/** One audit area's findings, with a switch to pick or drop them all. */
const FindingGroup = (props: FindingGroupProps) => {
	const { group, selected, onToggle, onToggleGroup } = props

	const count = group.checks.filter((check) => selected.has(check.id)).length
	const allSelected = count === group.checks.length

	return (
		<div className="vb-group">
			<div className="vb-group-head">
				<CategoryTile category={group.category} size={24} />
				<h3>{group.name}</h3>
				<span className="vb-group-count mono">
					{count}/{group.checks.length}
				</span>
				<button
					type="button"
					className="button button--quiet button--small vb-group-toggle"
					onClick={() => onToggleGroup(group.category, !allSelected)}
				>
					{allSelected ? 'Clear area' : 'Select area'}
				</button>
			</div>
			<ul className="vb-findings">
				{group.checks.map((check) => (
					<FindingRow
						key={check.id}
						check={check}
						checked={selected.has(check.id)}
						onToggle={onToggle}
					/>
				))}
			</ul>
		</div>
	)
}

export default memo(FindingGroup)
