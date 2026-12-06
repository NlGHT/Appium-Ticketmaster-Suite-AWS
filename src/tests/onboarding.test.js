const OnboardingPage = require('../pages/OnboardingPage');

describe('Onboarding', () => {

	beforeEach(async () => {
		await driver.activateApp('com.ticketmaster.mobile.android.na');
	});

	afterEach(async () => {
		await driver.terminateApp('com.ticketmaster.mobile.android.na');
	});

	it('should render the first run onboarding screens', async () => {
		await OnboardingPage.expectOnboardingScreen();

		await expect(OnboardingPage.onboardingTitle).toBeDisplayed();
		await expect(OnboardingPage.onboardingSubtitle).toBeDisplayed();
		await expect(OnboardingPage.nextButton).toBeDisplayed();
		await expect(OnboardingPage.nextButton).toBeEnabled();
	});

	it('should advance from the initial "Next" call to action to the final sign in or create account call to action', async () => {
		await OnboardingPage.expectOnboardingScreen();

		await OnboardingPage.advanceToFinalCallToAction();

		await OnboardingPage.expectFinalCallToAction();
	});

	it('should skip onboarding and land on the add favorites step', async () => {
		await OnboardingPage.skipToAddFavorites();

		await expect(OnboardingPage.addFavoritesTitle).toBeDisplayed();
		await expect(OnboardingPage.addFavoritesSubtitle).toBeDisplayed();
	});

	it('should continue the first run onboarding flow through the rest of the onboarding pages until the home screen is reached', async () => {
		// Skipping is how the first run flow is walked: the final call to action
		// is skipped into the add favorites step, and the add favorites step is
		// skipped into the notification prompt.
		await OnboardingPage.skipToAddFavorites();
		await OnboardingPage.completeOnboardingToHome();

		// Only once the home screen has been reached is onboarding considered
		// successful and completed - the home specs can now take over.
		const HomePage = require('../pages/HomePage');
		await HomePage.expectHomeScreen();
	});

});
