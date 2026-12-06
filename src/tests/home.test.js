const HomePage = require('../pages/HomePage');
const OnboardingPage = require('../pages/OnboardingPage');

describe('Home', () => {

	beforeEach(async () => {
		await driver.activateApp('com.ticketmaster.mobile.android.na');

		// The first run onboarding flow can render again on app relaunch, so the
		// home specs make sure the flow has been walked through before asserting
		// on the personalized home screen.
		await OnboardingPage.ensureAtHomeScreen();
	});

	afterEach(async () => {
		await driver.terminateApp('com.ticketmaster.mobile.android.na');
	});

	it('should render the personalized home screen with location, search and event content', async () => {
		await HomePage.expectHomeScreen();

		await expect(HomePage.locationText).toBeDisplayed();
	});

	it('should open the first trending event of the personalized home screen', async () => {
		await HomePage.expectHomeScreen();

		// The tap hands the app from the personalized home screen into the event
		// details flow that the first trending event leads to.
		await HomePage.openFirstTrendingEvent();

		await HomePage.expectEventScreen();
	});

});
