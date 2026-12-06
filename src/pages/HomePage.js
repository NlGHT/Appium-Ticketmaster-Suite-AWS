const OnboardingPage = require('./OnboardingPage');

class HomePage {
	async sleep(ms = 500) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	/**
	 * Bottom navigation destinations shown once onboarding completes.
	 * Content descriptions are human readable and platform agnostic - the same
	 * locators can be used against the iOS package without any rewrites.
	 */
	get navHome() { return $('~Home'); }
	get navWatchlist() { return $('~Watchlist'); }
	get navMyTickets() { return $('~My Tickets'); }
	get navAccount() { return $('~Account'); }

	/**
	 * Search bar shown in the top app bar of the home screen.
	 *
	 * The home screen content is hosted inside an Android Compose hierarchy
	 * (ComposeView), and Compose-hosted children do not resolve through
	 * content descriptions or resource ids - only through the underlying native
	 * view classes. The first run search bar is therefore resolved through its
	 * native `android.widget.EditText` class.
	 */
	get searchBar() { return $('android.widget.EditText'); }

	/**
	 * Section header shown at the top of the "For You" content.
	 *
	 * The header is personalized by the active location, so once the location
	 * context has been switched to Sydney the section renders as the trending
	 * feed for Australia.
	 */
	get trendingHeader() { return $('~Trending In Australia'); }

	/**
	 * Location context shown above the personalized event content.
	 *
	 * The location header is a Compose hosted view as well - it is addressed
	 * through its content description, which Appium resolves reliably.
	 */
	get locationHeader() { return $('~Navigate to change location'); }
	get locationText() { return $('android=new UiSelector().resourceId("home:location_text")'); }

	/**
	 * Scrollable containers that hold the personalized event content.
	 */
	get contentList() { return $('android=new UiSelector().resourceId("home:content_list")'); }
	get forYouCarousel() { return $('android=new UiSelector().resourceId("home:for_you_carousel")'); }

	/**
	 * The first event of the "Trending In Australia" section - the featured
	 * event the personalized home screen leads with.
	 *
	 * The trending event cards render their headline as text content instead of
	 * a content description, so the event is resolved through its headline.
	 */
	get firstTrendingEvent() { return '//android.view.View[@resource-id="home:content_list"]/android.view.View[3]/android.view.View[1]/android.view.View[1]'; }

	/**
	 * Hero / featured event content rendered at the top of the for you flow.
	 */
	get heroImage() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/iv_ignite_hero_image")'); }
	get heroTitle() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/tv_hero_title")'); }
	get heroSubtitle() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/tv_hero_subtitle")'); }
	get heroContainer() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/collapsing_hero")'); }

	/**
	 * Waits until the element behind the given selector is displayed and
	 * returns it. The lookup re-runs on every poll iteration, so a screen
	 * transition that replaces the element underneath us is picked up instead
	 * of failing on a stale element reference.
	 */
	async waitForDisplayed(selectorOrElement, timeoutMs = 30000) {
		const start = Date.now();
		let lastError;
		while (Date.now() - start < timeoutMs) {
			try {
				let el;
				if (typeof selectorOrElement === 'string') {
					const els = await $$(selectorOrElement);
					if (els.length > 0) el = els[0];
				} else {
					el = selectorOrElement;
				}
				if (el && await el.isDisplayed()) {
					return el;
				}
			} catch (e) {
				lastError = e;
			}
			await this.sleep(500);
		}
		const desc = typeof selectorOrElement === 'string'
			? selectorOrElement
			: selectorOrElement.selector || 'element';
		throw new Error(
			`waitForDisplayed timed out after ${timeoutMs}ms waiting for displayed element: ${desc}` +
			(lastError ? ` - last error: ${lastError.message}` : '')
		);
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
				// Swallow transient lookup errors and keep polling until the timeout elapses.
			}
			await this.sleep(500);
		}
		throw new Error('waitForEnabled timed out after ' + timeoutMs + 'ms waiting for enabled element: ' + selector);
	}

	/**
	 * Switches the app location context to Sydney through the location picker
	 * that opens from the home screen location header.
	 *
	 * The location header hands the app a small bottom sheet that carries its
	 * own text entry - typing the city name and picking the suggestion applies
	 * the new location, which then has to be verified against the location text
	 * the home screen renders.
	 */
	async setLocationToSydney() {
		await this.setLocationTo('Sydney');
	}

	/**
	 * Switches the app location context to the given city through the location
	 * picker that the home screen location header hands the app.
	 */
	async setLocationTo(city) {
		const locationHeader = await this.waitForDisplayed('~Navigate to change location');
		await locationHeader.click();

		const locationInput = await this.waitForDisplayed('android.widget.EditText');
		await locationInput.setValue(city);

		const cityOption = await this.waitForDisplayed('~' + city);
		await cityOption.click();

		const locationTextElement = await this.waitForDisplayed('android=new UiSelector().resourceId("home:location_text")');
		const locationText = await locationTextElement.getText();
		expect(locationText).toContain(city);
	}

	/**
	 * Hands the app from wherever it currently is back into the home screen and
	 * asserts that the home screen renders the given location context.
	 */
	async expectLocationOnHomeScreen(city) {
		const homeNav = await this.waitForDisplayed('~Home');
		await expect(homeNav).toBeDisplayed();
		await expect(homeNav).toBeEnabled();
		await homeNav.click();

		const locationTextElement = await this.waitForDisplayed('android=new UiSelector().resourceId("home:location_text")');
		const locationText = await locationTextElement.getText();
		expect(locationText).toContain(city);
	}

	/**
	 * Asserts that the personalized home screen rendered all of its key
	 * content: navigation, search, location context and the for you flow.
	 *
	 * The location context is switched to Sydney before the content assertions
	 * run - the personalized content of the home screen is only rendered once
	 * the app knows which city it should personalize against.
	 */
	async expectHomeScreen() {
		const atHomeScreen = await OnboardingPage.ensureAtHomeScreen();
		expect(atHomeScreen).toBeTruthy();

		// Every key element is polled for before it is asserted on, because the
		// personalized home screen can swap in its content while we are waiting.
		await this.waitForDisplayed(this.navHome);
		await expect(this.navHome).toBeDisplayed();
		await expect(this.navWatchlist).toBeDisplayed();
		await expect(this.navMyTickets).toBeDisplayed();
		await expect(this.navAccount).toBeDisplayed();

		await this.waitForDisplayed(this.searchBar);
		await expect(this.searchBar).toBeDisplayed();

		await this.waitForDisplayed(this.locationHeader);
		await expect(this.locationHeader).toBeDisplayed();
		await expect(this.locationText).toBeDisplayed();

		await this.setLocationToSydney();

		const trendingHeaderElement = await this.waitForDisplayed(this.trendingHeader);
		await expect(trendingHeaderElement).toBeDisplayed();

		await this.waitForDisplayed(this.contentList);
		await expect(this.contentList).toBeDisplayed();

		const forYouCarouselElement = await this.waitForDisplayed('android=new UiSelector().resourceId("home:for_you_carousel")');
		await expect(forYouCarouselElement).toBeDisplayed();
	}

	/**
	 * Opens the first trending event of the personalized home screen by
	 * tapping through the featured event card of the trending section.
	 *
	 * The tap hands the app from the home screen into the event flow, so the
	 * caller is expected to assert on the event screen that takes over from
	 * here.
	 */
	async openFirstTrendingEvent() {
		const trendingHeaderElement = await this.waitForDisplayed(this.trendingHeader);
		await expect(trendingHeaderElement).toBeDisplayed();
		const firstTrendingEvent = await this.waitForDisplayed(this.firstTrendingEvent);
		await expect(firstTrendingEvent).toBeDisplayed();
		await expect(firstTrendingEvent).toBeEnabled();
		await firstTrendingEvent.click();
	}

	/**
	 * Asserts that the event details flow took over from the personalized home
	 * screen after the first trending event has been opened.
	 *
	 * The event hero - image, title and subtitle - is what hands the app into
	 * the event details flow, so waiting on the hero title is enough to know the
	 * tap landed on the trending event content instead of a dead end.
	 */
	async expectEventScreen() {
		const eventTitle = await this.waitForDisplayed('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/tv_hero_title")');
		await expect(eventTitle).toBeDisplayed();
		await expect(eventTitle).toBeEnabled();
	}
}

module.exports = new HomePage();
