const HomePage = require('../pages/HomePage');
const OnboardingPage = require('../pages/OnboardingPage');
const allureReporter = require('@wdio/allure-reporter').default;

describe('Home', () => {

	beforeEach(async () => {
		await driver.activateApp('com.ticketmaster.mobile.android.na');

		await OnboardingPage.ensureAtHomeScreen();
	});

	afterEach(async () => {
		await driver.terminateApp('com.ticketmaster.mobile.android.na');
	});

	it('should render the personalized home screen with location, search and event content', async () => {
		await allureReporter.addSeverity('normal');
		await HomePage.expectHomeScreen();

		await expect(HomePage.locationText).toBeDisplayed();
	});

	it('should open the first trending event of the personalized home screen', async () => {
		await allureReporter.addSeverity('normal');
		await HomePage.expectHomeScreen();

		await HomePage.openFirstTrendingEvent();

		await HomePage.expectEventScreen();
	});

});
