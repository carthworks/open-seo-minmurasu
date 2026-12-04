import type { NavGroup } from './app-shell.types'

export const NAV: NavGroup[] = [
	{
		title: 'Audit',
		items: [
			{ href: '/', label: 'New audit', icon: 'audit' },
			{ href: '/analytics', label: 'Analytics & Tracking', icon: 'analytics' },
			{ href: '/cro', label: 'CRO & Lead Capture', icon: 'cro' },
			{ href: '/llm-visibility', label: 'LLM Visibility', icon: 'ai' },
			{ href: '/preview', label: 'Share preview', icon: 'image' },
			{ href: '/compare', label: 'Compare', icon: 'compare' }
		]
	},
	{
		title: 'Tools',
		items: [
			{ href: '/tools', label: 'SEO Utilities', icon: 'tools' },
			{ href: '/checklist', label: 'SEO Checklist', icon: 'checklist' },
			{ href: '/sitemap', label: 'Sitemap', icon: 'sitemap' },
			{ href: '/developers/api', label: 'API Reference', icon: 'code' }
		]
	},
	{
		title: 'Agency',
		items: [
			{ href: '/services', label: 'Services', icon: 'sparkline' },
			{ href: '/pricing', label: 'Pricing', icon: 'trust' },
			{ href: '/contact', label: 'Contact', icon: 'mail' },
			{ href: '/about', label: 'About us', icon: 'info' },
			{ href: '/help', label: 'Help & How-to', icon: 'info' }
		]
	},
	{
		title: 'Admin',
		adminOnly: true,
		items: [
			{ href: '/leads', label: 'Captured Leads', icon: 'mail' },
			{ href: '/keyword-audit', label: 'SEO & Keywords', icon: 'search' },
			{ href: '/history', label: 'History', icon: 'clock' },
			{ href: '/crawls', label: 'Crawler', icon: 'crawl' },
			{ href: '/monitors', label: 'Monitors', icon: 'bell' },
			{ href: '/settings', label: 'Settings', icon: 'settings' }
		]
	}
]

export const REPOSITORY_URL = 'https://github.com/carthworks/open-seo-minmurasu'
