'use client'

import { memo, useState } from 'react'
import { Icon } from '@web/components/icon'
import { trackEvent } from '@web/lib/track'
import { promptFileName } from '@web/screens/vibecode-builder-screen/vibecode-builder-screen.utils'
import { estimateTokens } from './prompt-preview.utils'
import type { PromptPreviewProps } from './prompt-preview.types'

/** The live prompt, with copy and download. */
const PromptPreview = (props: PromptPreviewProps) => {
	const { prompt, domain, selectedCount } = props

	const [copied, setCopied] = useState(false)

	const handleCopyClick = async () => {
		await navigator.clipboard.writeText(prompt)
		setCopied(true)
		trackEvent('vibecode_prompt_copy', { issues: selectedCount })
		setTimeout(() => setCopied(false), 2000)
	}

	const handleDownloadClick = () => {
		const blob = new Blob([prompt], { type: 'text/markdown;charset=utf-8' })
		const url = URL.createObjectURL(blob)
		const link = document.createElement('a')
		link.href = url
		link.download = promptFileName(domain)
		link.click()
		URL.revokeObjectURL(url)
		trackEvent('vibecode_prompt_download', { issues: selectedCount })
	}

	return (
		<aside className="vb-preview" aria-labelledby="vb-preview-title">
			<div className="vb-preview-head">
				<div>
					<h2 id="vb-preview-title">3. Copy your prompt</h2>
					<p className="muted mono">
						{selectedCount} issue{selectedCount === 1 ? '' : 's'} · ~
						{estimateTokens(prompt).toLocaleString('en-IN')} tokens
					</p>
				</div>
				<div className="vb-preview-actions">
					<button
						type="button"
						className="button button--small"
						onClick={handleDownloadClick}
					>
						<Icon name="download" size={14} />
						<span>.md</span>
					</button>
					<button
						type="button"
						className="button button--accent button--small"
						onClick={handleCopyClick}
						disabled={selectedCount === 0}
					>
						<Icon name={copied ? 'check' : 'code'} size={14} />
						<span>{copied ? 'Copied' : 'Copy prompt'}</span>
					</button>
				</div>
			</div>
			<pre className="vb-preview-pre mono" tabIndex={0} aria-label="Prompt preview">
				<code>{prompt}</code>
			</pre>
			<p className="vb-preview-tip muted">
				Open your project in your AI tool, paste the prompt, then re-run the audit to check
				the fixes.
			</p>
		</aside>
	)
}

export default memo(PromptPreview)
