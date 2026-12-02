import { cookies } from 'next/headers'
import { ADMIN_COOKIE_NAME, verifyAdminToken } from '@shared/auth'

export interface AdminState {
	hasAdminPassword: boolean
	isAdmin: boolean
}

/** Checks whether ADMIN_PASSWORD is configured and whether the current request holds a valid admin cookie. */
export async function getAdminState(): Promise<AdminState> {
	const password = process.env.ADMIN_PASSWORD?.trim()
	if (!password) {
		return { hasAdminPassword: false, isAdmin: true }
	}
	const cookieStore = await cookies()
	const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
	const isAdmin = await verifyAdminToken(token, password)

	return { hasAdminPassword: true, isAdmin }
}
