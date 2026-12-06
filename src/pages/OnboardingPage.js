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

	/**
	 * Waits until the element behind the given selector is displayed and
	 * returns it. The lookup re-runs on every poll iteration, so a screen
	 * transition that replaces the element underneath us is picked up instead
	 * of failing on a stale element reference.
	 */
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

	/**
	 * Waits until the element behind the given selector is enabled and
	 * returns it.
	 */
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

	/**
	 * Asserts that the initial onboarding screen is rendered with the expected
	 * title, subtitle and actions. The skip action is not part of the initial
	 * screen - it only shows up once onboarding has progressed to the final call
	 * to action - so it is intentionally not asserted here.
	 */
	async expectOnboardingScreen() {
		await expect(this.nextButton).toBeDisplayed();
		await expect(this.nextButton).toBeEnabled();

		await expect(this.onboardingTitle).toBeDisplayed();
		await expect(this.onboardingSubtitle).toBeDisplayed();
	}

	/**
	 * Asserts that the final onboarding call to action is rendered with the
	 * expected action.
	 */
	async expectFinalCallToAction() {
		await expect(this.signInOrCreateAccountButton).toBeDisplayed();
		await expect(this.signInOrCreateAccountButton).toBeEnabled();
	}

	/**
	 * Advances the onboarding flow by tapping the primary button. The
	 * onboarding bubbles move over on their own once the button is hit, so we
	 * wait for the final call to action to show up before asserting on it - the
	 * element can be replaced while the screen swaps its content.
	 */
	async advanceToFinalCallToAction() {
		// Appium (UiAutomator2) does not implement the custom isElementClickable
		// script, so we assert on the W3C-supported enabled check and simply tap.
		await expect(this.nextButton).toBeEnabled();

		// The onboarding flow advances one page per tap of the next action and
		// the skip action only renders once the final call to action is reached.
		// Instead of waiting for a single screen swap after one tap, keep tapping
		// the next action while the skip action is not visible yet - this gets us
		// to the final call to action (and its skip action) way faster.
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

	/**
	 * Asserts that the add favorites onboarding step is rendered with the
	 * expected title, subtitle and search affordance.
	 */
	async expectAddFavorites() {
		await expect(this.addFavoritesTitle).toBeDisplayed();
		await expect(this.addFavoritesSubtitle).toBeDisplayed();
	}

	/**
	 * Skips the onboarding flow, which lands on the add favorites screen. The
	 * skip action only renders once onboarding has advanced to the final call
	 * to action, so the flow is run up to that point before skipping.
	 */
	async skipToAddFavorites() {
		await this.advanceToFinalCallToAction();

		const skipButton = await this.waitForSkipButton();

		await expect(skipButton).toBeDisplayed();
		await expect(skipButton).toBeEnabled();
		await skipButton.click();

		await this.expectAddFavorites();
	}

	/**
	 * Waits until the skip action of the current onboarding screen is rendered
	 * and returns it. The first run flow can keep leftover skip actions of the
	 * screens it already left behind, in which case the skip action of the
	 * currently rendered screen is the last match.
	 */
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

	/**
	 * Skips the add favorites step, which moves the first run flow into the
	 * push notification prompt. The flow is only allowed to keep skipping
	 * through the remaining onboarding pages until the home screen is reached.
	 */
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

	/**
	 * Waits until either the first run onboarding flow or the personalized
	 * home screen has been rendered and reports whether the first run flow is
	 * the screen that ended up being rendered.
	 *
	 * Right after the app gets activated - or right after the first run flow
	 * handed back from the home screen - the launch/splash sequence can still be
	 * settling, so the check polls instead of running a single lookup.
	 */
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

	/**
	 * Makes sure the first run onboarding flow has been walked through and the
	 * app handed back to the personalized home screen before home screen
	 * assertions run.
	 *
	 * If the onboarding flow is showing again - which is what happens when the
	 * app relaunches before the first run state has been fully persisted - the
	 * flow is skipped through until the home screen is reached.
	 */
	async ensureAtHomeScreen() {
		let firstRunActive = await this.waitForFirstRunOrHome();

		// The first run flow can bounce back into the onboarding screens right
		// after it completed and landed on the home screen - so keep driving the
		// flow until the app settles on the home screen and stays there.
		let attempts = 0;
		while (firstRunActive && attempts < 5) {
			try {
				await this.skipToAddFavorites();
				const homeRendered = await this.completeOnboardingToHome();

				if (homeRendered) {
					// The home screen has been reached - onboarding is complete and
					// the home specs can take over from here.
					return homeRendered;
				}
			} catch (e) {
				// A pass can end up on an unexpected screen (for example the
				// sign in flow) instead of the home screen - treat it as a failed
				// pass and reset before driving on.
			}

			attempts += 1;

			// The pass did not hand back to the home screen - which is what leads
			// the next pass into driving from a half driven flow state. Reset the
			// app into a known state so the next pass starts from the first
			// onboarding screen instead of wherever the previous pass got stuck.
			await driver.terminateApp('com.ticketmaster.mobile.android.na');
			await driver.activateApp('com.ticketmaster.mobile.android.na');
			await this.sleep(2000);
			console.log(attempts);

			firstRunActive = await this.waitForFirstRunOrHome();
		}

		return !firstRunActive;
	}

	/**
	 * Continues the first run onboarding flow through the rest of the
	 * onboarding pages: push notifications, the location prompt and the system
	 * permission dialogs that follow, until the app hands back to the
	 * personalized home screen.
	 *
	 * Onboarding is only considered successful and completed once the home
	 * screen has been reached - the home specs then take over from here.
	 */
	async completeOnboardingToHome() {
		const { enableNotificationsButton, notNowButton } = await this.skipToNotificationPrompt();

		await expect(enableNotificationsButton).toBeEnabled();
		await enableNotificationsButton.click();

		const locationContinueButton = await this.waitForDisplayed('id=com.ticketmaster.mobile.android.na:id/btnContinue');
		await expect(locationContinueButton).toBeEnabled();
		await locationContinueButton.click();

		// The location prompt -> system location permission dialog -> deny used
		// to follow here. With the permission pre-granted no dialog surfaces and
		// the app hands back to the home screen, which the specs assert on.
		//
		// Leaving the last onboarding call to action hands the app back into the
		// personalized home screen, which is hosted inside a Compose hierarchy and
		// can take a moment to render - so wait for the home navigation before the
		// callers pick up the flow again.
		// let onBoardingActive = await this.waitForFirstRunOrHome();
		// let homeActive = !onBoardingActive;
		// if (onBoardingActive) {
			// await driver.terminateApp('com.ticketmaster.mobile.android.na');
			// await driver.activateApp('com.ticketmaster.mobile.android.na');
			// onBoardingActive = await this.waitForFirstRunOrHome();
			// homeActive = !onBoardingActive;
		// }
		let homeActive = this.ensureAtHomeScreen();

		return homeActive;
	}
}

module.exports = new OnboardingPage();
