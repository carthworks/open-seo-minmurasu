export type CodeLang = 'curl' | 'javascript' | 'python'

export interface ApiDocsScreenProps {
	baseUrl: string
}

export interface ApiEndpointDoc {
	id: string
	method: 'GET' | 'POST'
	path: string
	title: string
	auth: 'Public' | 'Admin'
	description: string
	requestBody?: string
	responseExample: string
	curl: string
	javascript: string
	python: string
}
