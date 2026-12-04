import { CATEGORIES } from '@shared/grades'
import {
	DEFAULT_VIBECODE_OPTIONS,
	VIBECODE_FORMAT_CHOICES,
	VIBECODE_STACK_CHOICES,
	VIBECODE_TOOL_CHOICES,
	type VibecodeOptions
} from '@shared/vibecode'
import type { CheckResult } from '@shared/types'
import type { FindingGroupData, QuickFilterId } from './vibecode-builder-screen.types'

/** Findings grouped by audit area, in the areas' usual order. */
export function groupFindings(checks: CheckResult[]): FindingGroupData[] {
	return CATEGORIES.map((category) => ({
		category: category.id,
		name: category.name,
		checks: checks.filter((check) => check.category === category.id)
	})).filter((group) => group.checks.length > 0)
}

/** The ids a quick filter selects. */
export function idsForFilter(checks: CheckResult[], filter: QuickFilterId): string[] {
	if (filter === 'none') {
		return []
	}
	if (filter === 'failed') {
		return checks.filter((check) => check.status === 'fail').map((check) => check.id)
	}
	if (filter === 'high') {
		return checks.filter((check) => check.priority === 'high').map((check) => check.id)
	}

	return checks.map((check) => check.id)
}

/** Saved options from an earlier visit, ignoring anything unknown or malformed. */
export function readSavedOptions(raw: string | null): Partial<VibecodeOptions> {
	if (!raw) {
		return {}
	}

	try {
		const saved = JSON.parse(raw) as Partial<VibecodeOptions>
		const result: Partial<VibecodeOptions> = {}
		if (VIBECODE_TOOL_CHOICES.some((choice) => choice.value === saved.tool)) {
			result.tool = saved.tool
		}
		if (VIBECODE_STACK_CHOICES.some((choice) => choice.value === saved.stack)) {
			result.stack = saved.stack
		}
		if (VIBECODE_FORMAT_CHOICES.some((choice) => choice.value === saved.format)) {
			result.format = saved.format
		}
		for (const key of [
			'includeDetails',
			'includeChecklist',
			'includeVerification',
			'protectContent',
			'stepByStep'
		] as const) {
			if (typeof saved[key] === 'boolean') {
				result[key] = saved[key]
			}
		}

		return result
	} catch {
		return {}
	}
}

/** The options worth remembering: everything but the one-off notes. */
export function optionsToSave(options: VibecodeOptions): string {
	const { notes: _notes, ...rest } = options

	return JSON.stringify(rest)
}

export function initialOptions(defaultStack: VibecodeOptions['stack']): VibecodeOptions {
	return { ...DEFAULT_VIBECODE_OPTIONS, stack: defaultStack }
}

export function promptFileName(domain: string): string {
	return `vibecode-prompt-${domain.replace(/[^a-z0-9.-]/gi, '-')}.md`
}
