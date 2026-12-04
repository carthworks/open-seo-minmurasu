import { memo } from 'react'
import { COMPARISON_ROWS } from '@shared/pricing'
import { COLUMNS } from './comparison-table.constants'

const ComparisonTable = () => (
	<section className="pricing-section" aria-labelledby="compare-plans-title">
		<div className="pricing-section-head">
			<h2 id="compare-plans-title">Compare plans</h2>
		</div>
		<div className="pricing-table-wrap">
			<table className="pricing-table">
				<thead>
					<tr>
						<th scope="col">
							<span className="sr-only">Feature</span>
						</th>
						{COLUMNS.map((column) => (
							<th key={column} scope="col">
								{column}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{COMPARISON_ROWS.map((row) => (
						<tr key={row.label}>
							<th scope="row">{row.label}</th>
							{row.included.map((included, index) => (
								<td key={COLUMNS[index]} className={included ? 'is-yes' : 'is-no'}>
									<span aria-hidden="true">{included ? '✓' : '–'}</span>
									<span className="sr-only">
										{included ? 'Included' : 'Not included'}
									</span>
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	</section>
)

export default memo(ComparisonTable)
