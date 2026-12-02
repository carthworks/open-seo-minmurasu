'use client'

import { memo, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { EmptyState } from '@web/components/empty-state'
import { Icon } from '@web/components/icon'
import { Input } from '@web/components/input'
import { PageHeader } from '@web/components/page-header'
import { ToastContainer, useToast } from '@web/components/toast'
import { playClick, playError, playSuccess } from '@web/lib/sound'
import { relativeTime } from '@web/lib/time'
import type { AuditDeliveryChannel } from '@shared/types'
import type { LeadSortKey, LeadsScreenProps, SortDir } from './leads-screen.types'

const CHANNEL_LABEL: Record<AuditDeliveryChannel, string> = {
	whatsapp_call: 'WhatsApp + Call',
	email: 'Work Email',
	phone: 'Direct Phone Call'
}

const PAGE_SIZES = [10, 25, 50, 100]

function digitsOnly(phone: string): string {
	return phone.replace(/[^\d]/g, '')
}

function csvCell(value: string | number | undefined): string {
	const s = String(value ?? '').replace(/"/g, '""')

	return `"${s}"`
}

/** Hidden sales & marketing DataGrid of all submitted client audit leads with sorting, filters, and pagination. */
const LeadsScreen = (props: LeadsScreenProps) => {
	const { leads: initialLeads, now } = props
	const router = useRouter()
	const [leads, setLeads] = useState(initialLeads)
	const [query, setQuery] = useState('')
	const [priorityFilter, setPriorityFilter] = useState('all')
	const [channelFilter, setChannelFilter] = useState<'all' | AuditDeliveryChannel>('all')
	const [sortKey, setSortKey] = useState<LeadSortKey>('createdAt')
	const [sortDir, setSortDir] = useState<SortDir>('desc')
	const [pageSize, setPageSize] = useState(10)
	const [page, setPage] = useState(1)
	const [selected, setSelected] = useState<Set<string>>(() => new Set())
	const [contacted, setContacted] = useState<Set<string>>(() => new Set())
	const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
	const [confirmBulkDelete, setConfirmBulkDelete] = useState(false)
	const [deleting, setDeleting] = useState(false)
	const { toasts, push, dismiss } = useToast()

	useEffect(() => {
		setLeads(initialLeads)
	}, [initialLeads])

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem('openseo_contacted_leads')
			if (raw) setContacted(new Set(JSON.parse(raw) as string[]))
		} catch {
			// ignore storage errors
		}
	}, [])

	const persistContacted = (next: Set<string>) => {
		setContacted(next)
		try {
			window.localStorage.setItem('openseo_contacted_leads', JSON.stringify([...next]))
		} catch {
			// ignore storage errors
		}
	}

	const priorities = useMemo(
		() => [...new Set(leads.map((r) => r.client?.priority).filter((p): p is string => Boolean(p)))],
		[leads]
	)

	const filtered = useMemo(() => {
		const needle = query.trim().toLowerCase()

		return leads.filter((r) => {
			const c = r.client!
			if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false
			if (channelFilter !== 'all' && c.deliveryChannel !== channelFilter) return false
			if (!needle) return true

			return (
				c.fullName.toLowerCase().includes(needle) ||
				c.email.toLowerCase().includes(needle) ||
				c.phone.toLowerCase().includes(needle) ||
				(c.company || '').toLowerCase().includes(needle) ||
				r.domain.toLowerCase().includes(needle) ||
				c.priority.toLowerCase().includes(needle) ||
				c.growthGoal.toLowerCase().includes(needle)
			)
		})
	}, [leads, query, priorityFilter, channelFilter])

	const sorted = useMemo(() => {
		const copy = [...filtered]
		const factor = sortDir === 'asc' ? 1 : -1
		copy.sort((a, b) => {
			const ca = a.client!
			const cb = b.client!
			switch (sortKey) {
				case 'score':
					return (a.score - b.score) * factor
				case 'fullName':
					return ca.fullName.localeCompare(cb.fullName) * factor
				case 'company':
					return (ca.company || '').localeCompare(cb.company || '') * factor
				case 'priority':
					return ca.priority.localeCompare(cb.priority) * factor
				case 'createdAt':
				default:
					return a.createdAt.localeCompare(b.createdAt) * factor
			}
		})

		return copy
	}, [filtered, sortKey, sortDir])

	const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
	const currentPage = Math.min(page, totalPages)
	const startIdx = (currentPage - 1) * pageSize
	const paged = sorted.slice(startIdx, startIdx + pageSize)

	const toggleSort = (key: LeadSortKey) => {
		if (sortKey === key) {
			setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
		} else {
			setSortKey(key)
			setSortDir(key === 'createdAt' || key === 'score' ? 'desc' : 'asc')
		}
		setPage(1)
	}

	const sortArrow = (key: LeadSortKey) => {
		if (sortKey !== key) return ''

		return sortDir === 'asc' ? ' ▲' : ' ▼'
	}

	const resetFilters = () => {
		setQuery('')
		setPriorityFilter('all')
		setChannelFilter('all')
		setPage(1)
	}

	const allPageSelected = paged.length > 0 && paged.every((r) => selected.has(r.id))

	const toggleSelectAllPage = () => {
		setSelected((prev) => {
			const next = new Set(prev)
			if (allPageSelected) paged.forEach((r) => next.delete(r.id))
			else paged.forEach((r) => next.add(r.id))

			return next
		})
	}

	const toggleRow = (id: string) => {
		setSelected((prev) => {
			const next = new Set(prev)
			if (next.has(id)) next.delete(id)
			else next.add(id)

			return next
		})
	}

	const toggleContacted = (id: string) => {
		const next = new Set(contacted)
		if (next.has(id)) next.delete(id)
		else next.add(id)
		persistContacted(next)
		playClick()
	}

	const markSelectedContacted = () => {
		const next = new Set(contacted)
		selected.forEach((id) => next.add(id))
		persistContacted(next)
		playSuccess()
		push(`Marked ${selected.size} lead${selected.size === 1 ? '' : 's'} as contacted.`)
	}

	const deleteOne = async (id: string) => {
		if (deleting) return
		setDeleting(true)
		try {
			const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' })
			if (!res.ok) throw new Error('Delete failed')
			setLeads((prev) => prev.filter((r) => r.id !== id))
			setSelected((prev) => {
				const next = new Set(prev)
				next.delete(id)

				return next
			})
			setConfirmDeleteId(null)
			playSuccess()
			push('Lead deleted.')
			router.refresh()
		} catch {
			playError()
			push('Could not delete lead.', 'fail')
		} finally {
			setDeleting(false)
		}
	}

	const deleteSelected = async () => {
		if (deleting || selected.size === 0) return
		setDeleting(true)
		const ids = [...selected]
		try {
			const results = await Promise.all(
				ids.map((id) => fetch(`/api/reports/${id}`, { method: 'DELETE' }))
			)
			const okIds = new Set(ids.filter((_, i) => results[i]?.ok))
			setLeads((prev) => prev.filter((r) => !okIds.has(r.id)))
			setSelected(new Set())
			setConfirmBulkDelete(false)
			playSuccess()
			push(`Deleted ${okIds.size} lead${okIds.size === 1 ? '' : 's'}.`)
			router.refresh()
		} catch {
			playError()
			push('Could not delete selected leads.', 'fail')
		} finally {
			setDeleting(false)
		}
	}

	const handleExportCsv = () => {
		const header = [
			'Date',
			'Full Name',
			'Company',
			'Phone',
			'Email',
			'Website',
			'Score',
			'Grade',
			'Primary Priority',
			'Preferred Channel',
			'Growth Goal',
			'Report Path'
		]
		const rows = sorted.map((r) => {
			const c = r.client!

			return [
				r.createdAt,
				c.fullName,
				c.company ?? '',
				c.phone,
				c.email,
				r.finalUrl,
				r.score,
				r.grade,
				c.priority,
				CHANNEL_LABEL[c.deliveryChannel],
				c.growthGoal,
				`/report/${r.id}`
			]
				.map(csvCell)
				.join(',')
		})
		const blob = new Blob([[header.join(','), ...rows].join('\n')], {
			type: 'text/csv;charset=utf-8;'
		})
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = `openseo-leads-${new Date().toISOString().slice(0, 10)}.csv`
		a.click()
		URL.revokeObjectURL(url)
		playSuccess()
		push(`Exported ${sorted.length} lead${sorted.length === 1 ? '' : 's'} to CSV.`)
	}

	return (
		<div className="screen">
			<PageHeader
				eyebrow="Sales & Marketing"
				title="Captured Leads"
				description={`${leads.length} client ${leads.length === 1 ? 'lead' : 'leads'} captured from the audit intake form.`}
				actions={
					<div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
						<Link className="button button--small" href="/newsletter-preview">
							<Icon name="mail" size={14} />
							Preview Email
						</Link>
						{leads.length > 0 && (
							<button
								type="button"
								className="button button--small"
								onClick={handleExportCsv}
							>
								<Icon name="download" size={14} />
								Export CSV ({sorted.length})
							</button>
						)}
					</div>
				}
			/>

			{leads.length > 0 && (
				<div
					className="report-card"
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						gap: 10,
						alignItems: 'center',
						padding: '12px 16px'
					}}
				>
					<label className="search-field" style={{ flex: '1 1 240px' }}>
						<Icon name="search" size={16} />
						<Input
							type="search"
							placeholder="Search name, company, email, phone, domain, goal..."
							aria-label="Search leads"
							value={query}
							onChange={(e) => {
								setQuery(e.currentTarget.value)
								setPage(1)
							}}
						/>
					</label>
					<select
						aria-label="Filter by priority"
						value={priorityFilter}
						onChange={(e) => {
							setPriorityFilter(e.currentTarget.value)
							setPage(1)
						}}
						style={{
							height: 36,
							padding: '0 10px',
							borderRadius: 8,
							border: '1px solid var(--line-strong)',
							background: 'var(--surface)'
						}}
					>
						<option value="all">All priorities</option>
						{priorities.map((p) => (
							<option key={p} value={p}>
								{p}
							</option>
						))}
					</select>
					<select
						aria-label="Filter by preferred channel"
						value={channelFilter}
						onChange={(e) => {
							setChannelFilter(e.currentTarget.value as 'all' | AuditDeliveryChannel)
							setPage(1)
						}}
						style={{
							height: 36,
							padding: '0 10px',
							borderRadius: 8,
							border: '1px solid var(--line-strong)',
							background: 'var(--surface)'
						}}
					>
						<option value="all">All channels</option>
						<option value="whatsapp_call">WhatsApp + Call</option>
						<option value="email">Work Email</option>
						<option value="phone">Direct Phone Call</option>
					</select>
					<select
						aria-label="Rows per page"
						value={pageSize}
						onChange={(e) => {
							setPageSize(Number(e.currentTarget.value))
							setPage(1)
						}}
						style={{
							height: 36,
							padding: '0 10px',
							borderRadius: 8,
							border: '1px solid var(--line-strong)',
							background: 'var(--surface)'
						}}
					>
						{PAGE_SIZES.map((size) => (
							<option key={size} value={size}>
								{size} / page
							</option>
						))}
					</select>
				</div>
			)}

			{leads.length === 0 ? (
				<EmptyState icon="mail" title="No leads captured yet">
					<p>
						When prospects submit the Free Murasu Score form on the homepage, their
						contact details, growth goals, and audit scores will appear here.
					</p>
				</EmptyState>
			) : sorted.length === 0 ? (
				<EmptyState icon="search" title="No matching leads">
					<p>No leads matched your current search or filter selection.</p>
					<p>
						<button type="button" className="button button--small" onClick={resetFilters}>
							Reset filters
						</button>
					</p>
				</EmptyState>
			) : (
				<div className="report-card" style={{ padding: '12px 14px' }}>
					{selected.size > 0 && (
						<div
							style={{
								display: 'flex',
								flexWrap: 'wrap',
								alignItems: 'center',
								justifyContent: 'space-between',
								gap: 10,
								padding: '8px 12px',
								marginBottom: 10,
								borderRadius: 8,
								background: 'var(--surface-2)',
								border: '1px solid var(--line-strong)'
							}}
						>
							<span className="mono" style={{ fontSize: 12.5, fontWeight: 600 }}>
								{selected.size} selected
							</span>
							<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
								<button
									type="button"
									className="button button--small"
									onClick={markSelectedContacted}
								>
									Mark Contacted
								</button>
								{confirmBulkDelete ? (
									<>
										<button
											type="button"
											className="button button--small"
											disabled={deleting}
											onClick={deleteSelected}
											style={{ color: 'var(--fail)', borderColor: 'var(--fail)' }}
										>
											{deleting ? 'Deleting…' : `Confirm Delete (${selected.size})`}
										</button>
										<button
											type="button"
											className="button button--small"
											onClick={() => setConfirmBulkDelete(false)}
										>
											Cancel
										</button>
									</>
								) : (
									<button
										type="button"
										className="button button--small"
										onClick={() => setConfirmBulkDelete(true)}
										style={{ color: 'var(--fail)' }}
									>
										<Icon name="trash" size={13} />
										Delete Selected
									</button>
								)}
								<button
									type="button"
									className="button button--small"
									onClick={() => {
										setSelected(new Set())
										setConfirmBulkDelete(false)
									}}
								>
									Clear
								</button>
							</div>
						</div>
					)}
					<table
						className="detail-table"
						style={{ width: '100%', tableLayout: 'fixed', fontSize: 12.5 }}
					>
						<thead>
							<tr>
								<th style={{ width: '4%', textAlign: 'center', padding: '8px 4px' }}>
									<input
										type="checkbox"
										aria-label="Select all leads on this page"
										checked={allPageSelected}
										onChange={toggleSelectAllPage}
									/>
								</th>
								<th style={{ width: '20%' }}>
									<button
										type="button"
										onClick={() => toggleSort('fullName')}
										style={{ border: 0, background: 'transparent', font: 'inherit', fontWeight: 700, cursor: 'pointer', padding: 0 }}
									>
										Lead{sortArrow('fullName')}
									</button>
									{' · '}
									<button
										type="button"
										onClick={() => toggleSort('createdAt')}
										style={{ border: 0, background: 'transparent', font: 'inherit', fontWeight: 600, cursor: 'pointer', padding: 0, color: 'var(--ink-3)' }}
									>
										Date{sortArrow('createdAt')}
									</button>
								</th>
								<th style={{ width: '22%' }}>Contact &amp; Delivery</th>
								<th style={{ width: '16%' }}>
									<button
										type="button"
										onClick={() => toggleSort('score')}
										style={{ border: 0, background: 'transparent', font: 'inherit', fontWeight: 700, cursor: 'pointer', padding: 0 }}
									>
										Site &amp; Score{sortArrow('score')}
									</button>
								</th>
								<th style={{ width: '21%' }}>
									<button
										type="button"
										onClick={() => toggleSort('priority')}
										style={{ border: 0, background: 'transparent', font: 'inherit', fontWeight: 700, cursor: 'pointer', padding: 0 }}
									>
										Priority &amp; Goal{sortArrow('priority')}
									</button>
								</th>
								<th style={{ width: '17%' }}>Actions</th>
							</tr>
						</thead>
						<tbody>
							{paged.map((r) => {
								const c = r.client!
								const isChecked = selected.has(r.id)
								const isContacted = contacted.has(r.id)
								const waDigits = digitsOnly(c.phone)
								const waText = encodeURIComponent(
									`Hi ${c.fullName}, we prepared your Murasu Score audit for ${r.domain} (Score: ${r.score}/100, Grade ${r.grade}). Let's discuss your goals!`
								)
								const mailSubject = encodeURIComponent(
									`Your Murasu Score Report for ${r.domain} (${r.grade} · ${r.score}/100)`
								)
								const mailBody = encodeURIComponent(
									`Hi ${c.fullName},\n\nThank you for requesting a digital audit for ${r.finalUrl}.\nOverall Score: ${r.score}/100 (Grade ${r.grade})\nPrimary Focus: ${c.priority}\n\nLet us know a good time to walk through the findings.`
								)

								return (
									<tr
										key={r.id}
										style={isChecked ? { background: 'var(--hover)' } : undefined}
									>
										<td style={{ textAlign: 'center', padding: '8px 4px' }}>
											<input
												type="checkbox"
												aria-label={`Select ${c.fullName}`}
												checked={isChecked}
												onChange={() => toggleRow(r.id)}
											/>
										</td>
										<td style={{ padding: '8px 8px', wordBreak: 'break-word' }}>
											<div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
												<strong>{c.fullName}</strong>
												<button
													type="button"
													onClick={() => toggleContacted(r.id)}
													title="Toggle contacted status"
													style={{
														border: '1px solid var(--line-strong)',
														borderRadius: 999,
														padding: '1px 7px',
														fontSize: 10.5,
														fontWeight: 600,
														cursor: 'pointer',
														background: isContacted ? 'var(--pass-soft)' : 'transparent',
														color: isContacted ? 'var(--pass)' : 'var(--ink-3)'
													}}
												>
													{isContacted ? '✓ Contacted' : 'New'}
												</button>
											</div>
											{c.company && (
												<div className="muted" style={{ fontSize: 12 }}>
													{c.company}
												</div>
											)}
											<div className="muted" style={{ fontSize: 11.5 }}>
												{relativeTime(r.createdAt, now)}
											</div>
										</td>
										<td style={{ padding: '8px 8px', wordBreak: 'break-word' }}>
											<div className="mono" style={{ fontSize: 12 }}>
												<a href={`tel:${c.phone}`}>{c.phone}</a>
											</div>
											<div style={{ fontSize: 12 }}>
												<a href={`mailto:${c.email}`}>{c.email}</a>
											</div>
											<div className="muted" style={{ fontSize: 11.5 }}>
												{CHANNEL_LABEL[c.deliveryChannel]}
											</div>
										</td>
										<td style={{ padding: '8px 8px', wordBreak: 'break-word' }}>
											<div>
												<a href={r.finalUrl} target="_blank" rel="noreferrer">
													{r.domain}
												</a>
											</div>
											<div className="mono" style={{ fontSize: 12 }}>
												<strong>{r.grade}</strong> · {r.score}/100
											</div>
										</td>
										<td
											style={{ padding: '8px 8px', wordBreak: 'break-word' }}
											title={c.growthGoal || undefined}
										>
											<div style={{ fontWeight: 600 }}>{c.priority}</div>
											{c.growthGoal && (
												<div
													className="muted"
													style={{
														fontSize: 11.5,
														display: '-webkit-box',
														WebkitLineClamp: 2,
														WebkitBoxOrient: 'vertical',
														overflow: 'hidden'
													}}
												>
													{c.growthGoal}
												</div>
											)}
										</td>
										<td style={{ padding: '8px 8px' }}>
											<div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
												{waDigits && (
													<a
														className="button button--small"
														style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
														href={`https://wa.me/${waDigits}?text=${waText}`}
														target="_blank"
														rel="noreferrer"
													>
														WA
													</a>
												)}
												<a
													className="button button--small"
													style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
													href={`tel:${c.phone}`}
												>
													Call
												</a>
												<a
													className="button button--small"
													style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
													href={`mailto:${c.email}?subject=${mailSubject}&body=${mailBody}`}
												>
													Email
												</a>
												<Link
													className="button button--small"
													style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
													href={`/report/${r.id}`}
												>
													Report
												</Link>
												{confirmDeleteId === r.id ? (
													<>
														<button
															type="button"
															className="button button--small"
															disabled={deleting}
															onClick={() => deleteOne(r.id)}
															style={{
																height: 26,
																padding: '0 8px',
																fontSize: 11.5,
																color: 'var(--fail)',
																borderColor: 'var(--fail)'
															}}
														>
															Confirm
														</button>
														<button
															type="button"
															className="button button--small"
															onClick={() => setConfirmDeleteId(null)}
															style={{ height: 26, padding: '0 8px', fontSize: 11.5 }}
														>
															Cancel
														</button>
													</>
												) : (
													<button
														type="button"
														className="button button--small"
														aria-label={`Delete ${c.fullName}`}
														onClick={() => setConfirmDeleteId(r.id)}
														style={{
															height: 26,
															padding: '0 7px',
															fontSize: 11.5,
															color: 'var(--fail)'
														}}
													>
														<Icon name="trash" size={12} />
													</button>
												)}
											</div>
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>

					<div
						style={{
							display: 'flex',
							flexWrap: 'wrap',
							alignItems: 'center',
							justifyContent: 'space-between',
							gap: 12,
							paddingTop: 14,
							marginTop: 12,
							borderTop: '1px solid var(--line)'
						}}
					>
						<span className="muted mono" style={{ fontSize: 12.5 }}>
							Showing {startIdx + 1}–{Math.min(startIdx + pageSize, sorted.length)} of{' '}
							{sorted.length}
						</span>
						<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
							<button
								type="button"
								className="button button--small"
								disabled={currentPage <= 1}
								onClick={() => setPage(1)}
							>
								First
							</button>
							<button
								type="button"
								className="button button--small"
								disabled={currentPage <= 1}
								onClick={() => setPage((p) => Math.max(1, p - 1))}
							>
								Prev
							</button>
							<span className="mono" style={{ fontSize: 12.5, padding: '0 6px' }}>
								Page {currentPage} / {totalPages}
							</span>
							<button
								type="button"
								className="button button--small"
								disabled={currentPage >= totalPages}
								onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
							>
								Next
							</button>
							<button
								type="button"
								className="button button--small"
								disabled={currentPage >= totalPages}
								onClick={() => setPage(totalPages)}
							>
								Last
							</button>
						</div>
					</div>
				</div>
			)}
			<ToastContainer toasts={toasts} onDismiss={dismiss} />
		</div>
	)
}

export default memo(LeadsScreen)
