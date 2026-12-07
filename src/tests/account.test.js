const AccountPage = require('../pages/AccountPage');
const HomePage = require('../pages/HomePage');
const OnboardingPage = require('../pages/OnboardingPage');
const allureReporter = require('@wdio/allure-reporter').default;

describe('Account', () => {

	beforeEach(async () => {
		await driver.activateApp('com.ticketmaster.mobile.android.na');

		await OnboardingPage.ensureAtHomeScreen();
	});

	afterEach(async () => {
		await driver.terminateApp('com.ticketmaster.mobile.android.na');
	});

	it('should render the account personalization menu with the inbox, favorites and location submenus', async () => {
		await allureReporter.addSeverity('critical');
		await AccountPage.openAccountScreen();
		await AccountPage.expectAccountScreen();
	});

	it('should open the inbox subpage from the account personalization menu and assert the signed out inbox state', async () => {
		await allureReporter.addSeverity('normal');
		await AccountPage.openAccountScreen();
		await AccountPage.openMyInbox();
	});

	it('should open the favorites subpage from the account personalization menu and assert the signed out favorites state', async () => {
		await allureReporter.addSeverity('normal');
		await AccountPage.openAccountScreen();
		await AccountPage.openFavorites();
	});

	it('should open the events watchlist subpage and assert the signed out events state', async () => {
		await allureReporter.addSeverity('normal');
		await AccountPage.openEventsWatchlist();
	});

	it('should open the events section from the favorites subpage and verify the signed out events state', async () => {
		await allureReporter.addSeverity('normal');
		await AccountPage.openAccountScreen();
		await AccountPage.openFavorites();

		await AccountPage.openEventsSectionFromFavorites();
	});

	it('should switch the location context through the account location picker and verify it on the home screen', async () => {
		await allureReporter.addSeverity('critical');
		await AccountPage.openAccountScreen();
		await AccountPage.setLocationTo('Melbourne');
		await HomePage.expectLocationOnHomeScreen('Melbourne');

		await AccountPage.openAccountScreen();
		await AccountPage.setLocationTo('Sydney');
		await HomePage.expectLocationOnHomeScreen('Sydney');
	});

});
