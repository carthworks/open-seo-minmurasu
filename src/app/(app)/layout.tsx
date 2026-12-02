import { getAdminState } from '@server/auth'
import { getSettings } from '@server/store'
import { AppShell } from '@web/components/app-shell'

const AppLayout = async (props: LayoutProps<'/'>) => {
	const { children } = props

	const [settings, admin] = await Promise.all([getSettings(), getAdminState()])

	return (
		<AppShell
			brandName={settings.brandName}
			brandLogo={settings.brandLogo || '/brand/min-murasu-logo.png'}
			isAdmin={admin.isAdmin}
			hasAdminPassword={admin.hasAdminPassword}
		>
			{children}
		</AppShell>
	)
}

export default AppLayout
