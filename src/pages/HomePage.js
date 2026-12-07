const OnboardingPage = require('./OnboardingPage');

class HomePage {
	async sleep(ms = 500) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	get navHome() { return $('~Home'); }
	get navWatchlist() { return $('~Watchlist'); }
	get navMyTickets() { return $('~My Tickets'); }
	get navAccount() { return $('~Account'); }

	get searchBar() { return $('android.widget.EditText'); }

	get trendingHeader() { return $('~Trending In Australia'); }

	get locationHeader() { return $('~Navigate to change location'); }
	get locationText() { return $('android=new UiSelector().resourceId("home:location_text")'); }

	get contentList() { return $('android=new UiSelector().resourceId("home:content_list")'); }
	get forYouCarousel() { return $('android=new UiSelector().resourceId("home:for_you_carousel")'); }

	get firstTrendingEvent() { return '//android.view.View[@resource-id="home:content_list"]/android.view.View[3]/android.view.View[1]/android.view.View[1]'; }

	get heroImage() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/iv_ignite_hero_image")'); }
	get heroTitle() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/tv_hero_title")'); }
	get heroSubtitle() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/tv_hero_subtitle")'); }
	get heroContainer() { return $('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/collapsing_hero")'); }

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

	async setLocationToSydney() {
		await this.setLocationTo('Sydney');
	}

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

	async expectLocationOnHomeScreen(city) {
		const homeNav = await this.waitForDisplayed('~Home');
		await expect(homeNav).toBeDisplayed();
		await expect(homeNav).toBeEnabled();
		await homeNav.click();

		const locationTextElement = await this.waitForDisplayed('android=new UiSelector().resourceId("home:location_text")');
		const locationText = await locationTextElement.getText();
		expect(locationText).toContain(city);
	}

	async expectHomeScreen() {
		const atHomeScreen = await OnboardingPage.ensureAtHomeScreen();
		expect(atHomeScreen).toBeTruthy();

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

	async openFirstTrendingEvent() {
		const trendingHeaderElement = await this.waitForDisplayed(this.trendingHeader);
		await expect(trendingHeaderElement).toBeDisplayed();
		const firstTrendingEvent = await this.waitForDisplayed(this.firstTrendingEvent);
		await expect(firstTrendingEvent).toBeDisplayed();
		await expect(firstTrendingEvent).toBeEnabled();
		await firstTrendingEvent.click();
	}

	async expectEventScreen() {
		const eventTitle = await this.waitForDisplayed('android=new UiSelector().resourceId("com.ticketmaster.mobile.android.na:id/tv_hero_title")');
		await expect(eventTitle).toBeDisplayed();
		await expect(eventTitle).toBeEnabled();
	}
}

module.exports = new HomePage();
