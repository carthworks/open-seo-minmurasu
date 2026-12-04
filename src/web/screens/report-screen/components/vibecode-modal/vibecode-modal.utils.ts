import { buildVibecodePrompt, DEFAULT_VIBECODE_OPTIONS, fixableChecks } from '@shared/vibecode'
import type { AuditReport } from '@shared/types'

/** The quick prompt: every failed and needs-work check, with the default options. */
export function generateVibecodePrompt(report: AuditReport): string {
	return buildVibecodePrompt(report, fixableChecks(report), DEFAULT_VIBECODE_OPTIONS)
}
