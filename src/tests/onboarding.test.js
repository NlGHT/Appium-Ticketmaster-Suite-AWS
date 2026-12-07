const OnboardingPage = require('../pages/OnboardingPage');
const allureReporter = require('@wdio/allure-reporter').default;

describe('Onboarding', () => {

	beforeEach(async () => {
		await driver.activateApp('com.ticketmaster.mobile.android.na');
	});

	afterEach(async () => {
		await driver.terminateApp('com.ticketmaster.mobile.android.na');
	});

	it('should render the first run onboarding screens', async () => {
		await allureReporter.addSeverity('trivial');
		await OnboardingPage.expectOnboardingScreen();

		await expect(OnboardingPage.onboardingTitle).toBeDisplayed();
		await expect(OnboardingPage.onboardingSubtitle).toBeDisplayed();
		await expect(OnboardingPage.nextButton).toBeDisplayed();
		await expect(OnboardingPage.nextButton).toBeEnabled();
	});

	it('should advance from the initial "Next" call to action to the final sign in or create account call to action', async () => {
		await allureReporter.addSeverity('trivial');
		await OnboardingPage.expectOnboardingScreen();

		await OnboardingPage.advanceToFinalCallToAction();

		await OnboardingPage.expectFinalCallToAction();
	});

	it('should skip onboarding and land on the add favorites step', async () => {
		await allureReporter.addSeverity('normal');
		await OnboardingPage.skipToAddFavorites();

		await expect(OnboardingPage.addFavoritesTitle).toBeDisplayed();
		await expect(OnboardingPage.addFavoritesSubtitle).toBeDisplayed();
	});

	it('should continue the first run onboarding flow through the rest of the onboarding pages until the home screen is reached', async () => {
		await allureReporter.addSeverity('critical');
		await OnboardingPage.skipToAddFavorites();
		await OnboardingPage.completeOnboardingToHome();

		const HomePage = require('../pages/HomePage');
		await HomePage.expectHomeScreen();
	});

});
