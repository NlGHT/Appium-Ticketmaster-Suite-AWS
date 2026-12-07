class AccountPage {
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

	get navAccount() { return '~Account'; }

	get navWatchlist() { return '~Watchlist'; }

	get personalizationHeader() { return 'android=new UiSelector().text("Personalization")'; }

	get myInboxEntry() { return 'android=new UiSelector().text("My Inbox")'; }
	get favoritesEntry() { return 'android=new UiSelector().text("Favorites")'; }
	get locationEntry() { return 'android=new UiSelector().text("Location")'; }

	get inboxTitle() { return 'android=new UiSelector().text("INBOX")'; }
	get emptyInboxText() { return 'android=new UiSelector().text("EMPTY INBOX")'; }
	get notSignedInText() { return 'android=new UiSelector().text("YOU\u2019RE NOT SIGNED IN")'; }

	get favoritesTitle() { return 'android=new UiSelector().text("No Favorites Added")'; }

	get eventsTab() { return 'android=new UiSelector().text("Events")'; }

	get eventsMessage() { return 'android=new UiSelector().text("Sign in to see your events")'; }

	get signInButton() { return 'android=new UiSelector().text("Sign In")'; }

	get addFavoritesButton() { return 'android=new UiSelector().text("Add Favorites")'; }

	get changeLocationHint() { return '~Change Location'; }
	get popularLocationsHeader() { return 'android=new UiSelector().text("Popular Locations")'; }
	get useCurrentLocation() { return '~Use Current Location'; }

	async openAccountScreen() {
		const accountNav = await this.waitForDisplayed(this.navAccount);
		await expect(accountNav).toBeDisplayed();
		await expect(accountNav).toBeEnabled();
		await accountNav.click();
	}

	async openWatchlist() {
		const watchlistNav = await this.waitForDisplayed(this.navWatchlist);
		await expect(watchlistNav).toBeDisplayed();
		await expect(watchlistNav).toBeEnabled();
		await watchlistNav.click();
	}

	async expectAccountScreen() {
		const personalizationHeader = await this.waitForDisplayed(this.personalizationHeader);
		await expect(personalizationHeader).toBeDisplayed();
		await expect(personalizationHeader).toBeEnabled();

		await this.expectEntryDisplayed(this.myInboxEntry);
		await this.expectEntryDisplayed(this.favoritesEntry);
		await this.expectEntryDisplayed(this.locationEntry);
	}

	async expectEntryDisplayed(selector, timeoutMs = 30000) {
		const entry = await this.waitForDisplayed(selector, timeoutMs);
		await expect(entry).toBeDisplayed();
		await expect(entry).toBeEnabled();
		return entry;
	}

	async openEntry(selector) {
		const entry = await this.expectEntryDisplayed(selector);
		await entry.click();
		return entry;
	}

	async openMyInbox() {
		const entry = await this.expectEntryDisplayed(this.myInboxEntry);
		await entry.click();

		const inboxTitle = await this.waitForDisplayed(this.inboxTitle);
		await expect(inboxTitle).toBeDisplayed();

		const emptyInbox = await this.waitForDisplayed(this.emptyInboxText);
		await expect(emptyInbox).toBeDisplayed();

		const notSignedIn = await this.waitForDisplayed(this.notSignedInText);
		await expect(notSignedIn).toBeDisplayed();
	}

	async openFavorites() {
		const entry = await this.expectEntryDisplayed(this.favoritesEntry);
		await entry.click();

		const favoritesTitle = await this.waitForDisplayed(this.favoritesTitle);
		await expect(favoritesTitle).toBeDisplayed();

		const addFavoritesButton = await this.waitForDisplayed(this.addFavoritesButton);
		await expect(addFavoritesButton).toBeDisplayed();
	}

	async openLocation() {
		const entry = await this.expectEntryDisplayed(this.locationEntry);
		await entry.click();

		const changeLocation = await this.waitForDisplayed(this.changeLocationHint);
		await expect(changeLocation).toBeDisplayed();

		const popularLocations = await this.waitForDisplayed(this.popularLocationsHeader);
		await expect(popularLocations).toBeDisplayed();

		const useCurrentLocation = await this.waitForDisplayed(this.useCurrentLocation);
		await expect(useCurrentLocation).toBeDisplayed();
	}

	async setLocationTo(city) {
		await this.openLocation();

		const locationInput = await this.waitForDisplayed('android.widget.EditText');
		await locationInput.setValue(city);

		const cityOption = await this.waitForDisplayed('~' + city);
		await cityOption.click();
	}

	async openEventsWatchlist() {
		await this.openWatchlist();

		const eventsTab = await this.waitForDisplayed(this.eventsTab);
		await expect(eventsTab).toBeDisplayed();
		await expect(eventsTab).toBeEnabled();

		const eventsMessage = await this.waitForDisplayed(this.eventsMessage);
		await expect(eventsMessage).toBeDisplayed();
	}

	async openEventsSectionFromFavorites() {
		const eventsTab = await this.waitForDisplayed(this.eventsTab);
		await expect(eventsTab).toBeDisplayed();
		await expect(eventsTab).toBeEnabled();
		await eventsTab.click();

		const eventsMessage = await this.waitForDisplayed(this.eventsMessage);
		await expect(eventsMessage).toBeDisplayed();

		const signInButton = await this.waitForDisplayed(this.signInButton);
		await expect(signInButton).toBeDisplayed();
	}
}

module.exports = new AccountPage();
