'use client'

import { memo, useEffect, useMemo, useState, type ChangeEvent } from 'react'
import {
	buildVibecodePrompt,
	fixableChecks,
	VIBECODE_FORMAT_CHOICES,
	VIBECODE_STACK_CHOICES,
	VIBECODE_TOGGLES,
	VIBECODE_TOOL_CHOICES,
	type VibecodeOptions,
	type VibecodeToggle
} from '@shared/vibecode'
import { BrandMark } from '@web/components/brand-mark'
import { Icon } from '@web/components/icon'
import type { CategoryId } from '@shared/types'
import { ChoiceGroup, type ChoiceField } from './components/choice-group'
import { FindingGroup } from './components/finding-group'
import { PromptPreview } from './components/prompt-preview'
import { QuickFilter } from './components/quick-filter'
import { ToggleRow } from './components/toggle-row'
import { OPTIONS_STORAGE_KEY, QUICK_FILTERS } from './vibecode-builder-screen.constants'
import type { QuickFilterId, VibecodeBuilderScreenProps } from './vibecode-builder-screen.types'
import {
	groupFindings,
	idsForFilter,
	initialOptions,
	optionsToSave,
	readSavedOptions
} from './vibecode-builder-screen.utils'

/** Pick the findings to fix and shape the prompt for your AI tool, stack and skill level. */
const VibecodeBuilderScreen = (props: VibecodeBuilderScreenProps) => {
	const { report, brandName, brandLogo, defaultStack } = props

	const findings = useMemo(() => fixableChecks(report), [report])
	const groups = useMemo(() => groupFindings(findings), [findings])
	const [selected, setSelected] = useState<string[]>(() => idsForFilter(findings, 'all'))
	const [options, setOptions] = useState<VibecodeOptions>(() => initialOptions(defaultStack))
	const [loaded, setLoaded] = useState(false)

	useEffect(() => {
		try {
			const saved = readSavedOptions(window.localStorage.getItem(OPTIONS_STORAGE_KEY))
			setOptions((current) => ({ ...current, ...saved }))
		} catch {
			// Storage can be blocked; the defaults still work.
		}
		setLoaded(true)
	}, [])

	useEffect(() => {
		if (!loaded) {
			return
		}

		try {
			window.localStorage.setItem(OPTIONS_STORAGE_KEY, optionsToSave(options))
		} catch {
			// Not remembering the options is fine.
		}
	}, [loaded, options])

	const selectedSet = useMemo(() => new Set(selected), [selected])
	const picked = useMemo(
		() => findings.filter((check) => selectedSet.has(check.id)),
		[findings, selectedSet]
	)
	const prompt = useMemo(
		() => buildVibecodePrompt(report, picked, options),
		[report, picked, options]
	)

	function handleOptionChange<K extends keyof VibecodeOptions>(
		key: K,
		value: VibecodeOptions[K]
	) {
		setOptions((current) => ({ ...current, [key]: value }))
	}

	function handleToggle(key: VibecodeToggle, value: boolean) {
		handleOptionChange(key, value)
	}

	function handleChoiceChange(field: ChoiceField, value: string) {
		// The value is always one of that field's own choices.
		setOptions((current) => ({ ...current, [field]: value }) as VibecodeOptions)
	}

	function handleFindingToggle(id: string) {
		setSelected((current) =>
			current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
		)
	}

	function handleGroupToggle(category: CategoryId, select: boolean) {
		const ids = findings.filter((check) => check.category === category).map((check) => check.id)
		setSelected((current) => {
			const rest = current.filter((id) => !ids.includes(id))

			return select ? [...rest, ...ids] : rest
		})
	}

	function handleQuickFilter(filter: QuickFilterId) {
		setSelected(idsForFilter(findings, filter))
	}

	function handleNotesChange(e: ChangeEvent<HTMLTextAreaElement>) {
		handleOptionChange('notes', e.currentTarget.value)
	}

	return (
		<div className="vb-page">
			<header className="vb-top-bar">
				<a className="report-top-bar-brand" href="/" aria-label={`${brandName} home`}>
					<BrandMark name={brandName} logo={brandLogo} />
				</a>
				<a className="button button--quiet button--small" href={`/report/${report.id}`}>
					<Icon name="arrowRight" size={14} className="vb-back-icon" />
					<span>Back to report</span>
				</a>
			</header>

			<section className="vb-hero">
				<span className="vibecode-badge">✨ VibeCode prompt builder</span>
				<h1>Build your AI fix prompt</h1>
				<p className="muted">
					Choose the issues from <strong>{report.domain}</strong> ({report.score}/100,{' '}
					{report.grade}) you want fixed, tell us your AI tool and how your site is built,
					and copy a prompt made for it.
				</p>
			</section>

			<div className="vb-layout">
				<div className="vb-controls">
					<section className="vb-card" aria-labelledby="vb-setup-title">
						<div className="vb-card-head">
							<h2 id="vb-setup-title">1. Set up the prompt</h2>
						</div>
						<ChoiceGroup
							field="tool"
							legend="AI tool"
							value={options.tool}
							choices={VIBECODE_TOOL_CHOICES}
							onChange={handleChoiceChange}
						/>
						<ChoiceGroup
							field="stack"
							legend="Your website is built with"
							value={options.stack}
							choices={VIBECODE_STACK_CHOICES}
							onChange={handleChoiceChange}
						/>
						<ChoiceGroup
							field="format"
							legend="What you want back"
							value={options.format}
							choices={VIBECODE_FORMAT_CHOICES}
							onChange={handleChoiceChange}
						/>
						<fieldset className="vb-fieldset">
							<legend>Options</legend>
							<div className="vb-toggles">
								{VIBECODE_TOGGLES.map((toggle) => (
									<ToggleRow
										key={toggle.key}
										toggle={toggle}
										checked={options[toggle.key]}
										onChange={handleToggle}
									/>
								))}
							</div>
						</fieldset>
						<label className="vb-notes" htmlFor="vb-notes">
							<span>Extra instructions (optional)</span>
							<textarea
								id="vb-notes"
								rows={3}
								value={options.notes}
								onChange={handleNotesChange}
								placeholder="e.g. Don't touch the header. Our brand colour is #F28C28. Use Tamil and English alt text."
							/>
						</label>
					</section>

					<section className="vb-card" aria-labelledby="vb-findings-title">
						<div className="vb-card-head">
							<div>
								<h2 id="vb-findings-title">2. Pick the issues</h2>
								<p className="muted">
									{selected.length} of {findings.length} selected
								</p>
							</div>
							<div
								className="vb-quick-filters"
								role="group"
								aria-label="Quick select"
							>
								{QUICK_FILTERS.map((filter) => (
									<QuickFilter
										key={filter.id}
										filter={filter}
										onSelect={handleQuickFilter}
									/>
								))}
							</div>
						</div>
						{groups.length === 0 ? (
							<p className="muted">
								This page passed every check. There is nothing to fix.
							</p>
						) : (
							<div className="vb-groups">
								{groups.map((group) => (
									<FindingGroup
										key={group.category}
										group={group}
										selected={selectedSet}
										onToggle={handleFindingToggle}
										onToggleGroup={handleGroupToggle}
									/>
								))}
							</div>
						)}
					</section>
				</div>

				<PromptPreview
					prompt={prompt}
					domain={report.domain}
					selectedCount={picked.length}
				/>
			</div>
		</div>
	)
}

export default memo(VibecodeBuilderScreen)
