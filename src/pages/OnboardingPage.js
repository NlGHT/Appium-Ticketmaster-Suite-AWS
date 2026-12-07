class OnboardingPage {
	get skipButton() { return $('id=com.ticketmaster.mobile.android.na:id/menu_action_skip'); }
	get nextButton() { return $('id=com.ticketmaster.mobile.android.na:id/btnNext'); }
	get signInOrCreateAccountButton() { return $('id=com.ticketmaster.mobile.android.na:id/btnNext'); }
	get onboardingTitle() { return $('id=com.ticketmaster.mobile.android.na:id/onboarding_title'); }
	get onboardingSubtitle() { return $('id=com.ticketmaster.mobile.android.na:id/onboarding_subtitle'); }
	get addFavoritesTitle() { return $('id=com.ticketmaster.mobile.android.na:id/favorites_onboarding_select_title'); }
	get addFavoritesSubtitle() { return $('id=com.ticketmaster.mobile.android.na:id/favorites_onboarding_select_sub_title'); }
	get enableNotificationsButton() { return $('id=com.ticketmaster.mobile.android.na:id/btnEnableNotification'); }
	get notNowButton() { return $('id=com.ticketmaster.mobile.android.na:id/btnNotNow'); }
	get allowButton() { return $('id=com.android.permissioncontroller:id/permission_allow_button'); }
	get denyButton() { return $('id=com.android.permissioncontroller:id/permission_deny_button'); }
	get locationAccuracyPrecise() { return $('~Precise'); }
	get locationAccuracyApproximate() { return $('~Approximate'); }
	get locationContinueButton() { return $('id=com.ticketmaster.mobile.android.na:id/btnContinue'); }
	get locationPromptMessage() { return $('id=com.android.permissioncontroller:id/permission_message'); }

	async sleep(ms = 500) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	async waitForDisplayed(selector, timeoutMs = 30000) {
		const start = Date.now();
		let lastError;
		while (Date.now() - start < timeoutMs) {
			try {
				const els = await $$(selector);
				if (els.length > 0) {
					const displayed = await els[0].isDisplayed();
					if (displayed) {
						return els[0];
					}
				}
			} catch (e) {
				lastError = e;
			}
			await this.sleep(500);
		}
		throw new Error('waitForDisplayed timed out after ' + timeoutMs + 'ms waiting for displayed element: ' + selector + (lastError ? ' - last error: ' + lastError.message : ''));
	}

	async waitForEnabled(selector, timeoutMs = 30000) {
		const start = Date.now();
		while (Date.now() - start < timeoutMs) {
			try {
				const els = await $$(selector);
				if (els.length > 0) {
					const enabled = await els[0].isEnabled();
					if (enabled) {
						return els[0];
					}
				}
			} catch (e) {
			}
			await this.sleep(500);
		}
		throw new Error('waitForEnabled timed out after ' + timeoutMs + 'ms waiting for enabled element: ' + selector);
	}

	async expectOnboardingScreen() {
		await expect(this.nextButton).toBeDisplayed();
		await expect(this.nextButton).toBeEnabled();

		await expect(this.onboardingTitle).toBeDisplayed();
		await expect(this.onboardingSubtitle).toBeDisplayed();
	}

	async expectFinalCallToAction() {
		await expect(this.signInOrCreateAccountButton).toBeDisplayed();
		await expect(this.signInOrCreateAccountButton).toBeEnabled();
	}

	async advanceToFinalCallToAction() {
		await expect(this.nextButton).toBeEnabled();

		for (let attempt = 0; attempt < 10; attempt += 1) {
			const skipButtons = await $$('id=com.ticketmaster.mobile.android.na:id/menu_action_skip');
			if (skipButtons.length > 0) {
				break;
			}

			const nextButton = await this.waitForDisplayed('id=com.ticketmaster.mobile.android.na:id/btnNext');
			await expect(nextButton).toBeEnabled();
			await nextButton.click();
			await this.sleep(500);
		}

		const finalCta = await this.waitForDisplayed('id=com.ticketmaster.mobile.android.na:id/btnNext');
		await expect(finalCta).toBeDisplayed();
		await expect(finalCta).toBeEnabled();
		return finalCta;
	}

	async expectAddFavorites() {
		await expect(this.addFavoritesTitle).toBeDisplayed();
		await expect(this.addFavoritesSubtitle).toBeDisplayed();
	}

	async skipToAddFavorites() {
		await this.advanceToFinalCallToAction();

		const skipButton = await this.waitForSkipButton();

		await expect(skipButton).toBeDisplayed();
		await expect(skipButton).toBeEnabled();
		await skipButton.click();

		await this.expectAddFavorites();
	}

	async waitForSkipButton(timeoutMs = 20000) {
		const start = Date.now();
		while (Date.now() - start < timeoutMs) {
			const skips = await $$('id=com.ticketmaster.mobile.android.na:id/menu_action_skip');
			if (skips.length > 0) {
				return skips.length > 1 ? skips[skips.length - 1] : skips[0];
			}
			await this.sleep(500);
		}
		throw new Error('waitForSkipButton timed out after ' + timeoutMs + 'ms waiting for displayed element: id=com.ticketmaster.mobile.android.na:id/menu_action_skip');
	}

	async skipToNotificationPrompt() {
		await this.expectAddFavorites();

		const skipButton = await this.waitForSkipButton();

		await expect(skipButton).toBeDisplayed();
		await expect(skipButton).toBeEnabled();
		await skipButton.click();

		const enableNotificationsButton = await this.waitForDisplayed('id=com.ticketmaster.mobile.android.na:id/btnEnableNotification');
		const notNowButton = await this.waitForDisplayed('id=com.ticketmaster.mobile.android.na:id/btnNotNow');

		await expect(enableNotificationsButton).toBeEnabled();
		await expect(notNowButton).toBeDisplayed();

		return { enableNotificationsButton, notNowButton };
	}

	async waitForFirstRunOrHome() {
		const onboardingSelector = 'id=com.ticketmaster.mobile.android.na:id/onboarding_title';
		const homeSelector = '~Home';
		const pollIntervalMs = 500;
		const timeoutMs = 10000;
		const start = Date.now();
		let firstRunActive = false;

		while (Date.now() - start < timeoutMs) {
			const onboardingEls = await $$(onboardingSelector);
			if (onboardingEls.length > 0) {
				firstRunActive = true;
				break;
			}

			const homeEls = await $$(homeSelector);
			if (homeEls.length > 0) {
				break;
			}

			await this.sleep(pollIntervalMs);
		}

		return firstRunActive;
	}

	async ensureAtHomeScreen() {
		let firstRunActive = await this.waitForFirstRunOrHome();

		let attempts = 0;
		while (firstRunActive && attempts < 5) {
			try {
				await this.skipToAddFavorites();
				const homeRendered = await this.completeOnboardingToHome();

				if (homeRendered) {
					return homeRendered;
				}
			} catch (e) {
			}

			attempts += 1;

			await driver.terminateApp('com.ticketmaster.mobile.android.na');
			await driver.activateApp('com.ticketmaster.mobile.android.na');
			await this.sleep(2000);

			firstRunActive = await this.waitForFirstRunOrHome();
		}

		return !firstRunActive;
	}

	async completeOnboardingToHome() {
		const { enableNotificationsButton, notNowButton } = await this.skipToNotificationPrompt();

		await expect(enableNotificationsButton).toBeEnabled();
		await enableNotificationsButton.click();

		const locationContinueButton = await this.waitForDisplayed('id=com.ticketmaster.mobile.android.na:id/btnContinue');
		await expect(locationContinueButton).toBeEnabled();
		await locationContinueButton.click();

		let homeActive = this.ensureAtHomeScreen();

		return homeActive;
	}
}

module.exports = new OnboardingPage();
