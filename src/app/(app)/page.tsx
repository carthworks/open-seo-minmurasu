import { getAdminState } from '@server/auth'
import { getSettings, listReports } from '@server/store'
import { HomeScreen } from '@web/screens/home-screen'

const HomePage = async () => {
	const [admin, settings] = await Promise.all([getAdminState(), getSettings()])
	const reports = admin.isAdmin ? await listReports() : []

	return (
		<HomeScreen
			recent={reports.slice(0, 6)}
			now={Date.now()}
			pagespeedEnabled={settings.pagespeedEnabled}
			brandName={settings.brandName}
			contactPhone={settings.contactPhone}
		/>
	)
}

export default HomePage
