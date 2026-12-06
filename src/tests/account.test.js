const AccountPage = require('../pages/AccountPage');
const HomePage = require('../pages/HomePage');
const OnboardingPage = require('../pages/OnboardingPage');

describe('Account', () => {

	beforeEach(async () => {
		await driver.activateApp('com.ticketmaster.mobile.android.na');

		// The first run onboarding flow can render again on app relaunch, so the
		// account specs make sure the flow has been walked through before asserting
		// on the account related screens.
		await OnboardingPage.ensureAtHomeScreen();
	});

	afterEach(async () => {
		await driver.terminateApp('com.ticketmaster.mobile.android.na');
	});

	it('should render the account personalization menu with the inbox, favorites and location submenus', async () => {
		await AccountPage.openAccountScreen();
		await AccountPage.expectAccountScreen();
	});

	it('should open the inbox subpage from the account personalization menu and assert the signed out inbox state', async () => {
		await AccountPage.openAccountScreen();
		await AccountPage.openMyInbox();
	});

	it('should open the favorites subpage from the account personalization menu and assert the signed out favorites state', async () => {
		await AccountPage.openAccountScreen();
		await AccountPage.openFavorites();
	});

	it('should open the events watchlist subpage and assert the signed out events state', async () => {
		await AccountPage.openEventsWatchlist();
	});

	it('should open the events section from the favorites subpage and verify the signed out events state', async () => {
		await AccountPage.openAccountScreen();
		await AccountPage.openFavorites();

		// The favorites sub page has just been opened and the signed out
		// favorites state - including the add favorites call to action hanging at
		// the bottom of the screen - has been awaited on, so now the hand over
		// into the events section through the top panel tab switch can be made.
		await AccountPage.openEventsSectionFromFavorites();
	});

	it('should switch the location context through the account location picker and verify it on the home screen', async () => {
		// Flip the location context to Melbourne through the account location
		// picker and verify the home screen picked it up.
		await AccountPage.openAccountScreen();
		await AccountPage.setLocationTo('Melbourne');
		await HomePage.expectLocationOnHomeScreen('Melbourne');

		// Flip the location context back to Sydney through the account location
		// picker and verify the home screen picked it up again.
		await AccountPage.openAccountScreen();
		await AccountPage.setLocationTo('Sydney');
		await HomePage.expectLocationOnHomeScreen('Sydney');
	});

});
