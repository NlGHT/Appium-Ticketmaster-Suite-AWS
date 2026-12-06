class AccountPage {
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
				// Swallow transient lookup errors and keep polling until the timeout elapses.
			}
			await this.sleep(500);
		}
		throw new Error('waitForEnabled timed out after ' + timeoutMs + 'ms waiting for enabled element: ' + selector);
	}

	/**
	 * Bottom navigation entry point into the Account tab.
	 *
	 * The account tab is the last of the four bottom navigation destinations,
	 * and its content is hosted inside a Compose hierarchy - the personalization
	 * menu entries below are resolved through their headline text instead.
	 */
	get navAccount() { return '~Account'; }

	/**
	 * Bottom navigation entry point into the Watchlist tab, which hosts the
	 * events watchlist sub page.
	 */
	get navWatchlist() { return '~Watchlist'; }

	/**
	 * Section header of the account personalization menu.
	 */
	get personalizationHeader() { return 'android=new UiSelector().text("Personalization")'; }

	/**
	 * Personalization submenus of the account page - the entries the account
	 * specs revolve around.
	 */
	get myInboxEntry() { return 'android=new UiSelector().text("My Inbox")'; }
	get favoritesEntry() { return 'android=new UiSelector().text("Favorites")'; }
	get locationEntry() { return 'android=new UiSelector().text("Location")'; }

	/**
	 * Inbox screen content - the signed out state and the empty inbox copy.
	 */
	get inboxTitle() { return 'android=new UiSelector().text("INBOX")'; }
	get emptyInboxText() { return 'android=new UiSelector().text("EMPTY INBOX")'; }
	get notSignedInText() { return 'android=new UiSelector().text("YOU\u2019RE NOT SIGNED IN")'; }

	/**
	 * Favorites screen content - the signed out state of the favorites list.
	 */
	get favoritesTitle() { return 'android=new UiSelector().text("No Favorites Added")'; }

	/**
	 * Top panel tab that hands the watchlist style screen over from the events
	 * section over to the favorites section and back.
	 */
	get eventsTab() { return 'android=new UiSelector().text("Events")'; }

	/**
	 * Events watchlist screen content - the signed out state of the events
	 * watchlist.
	 */
	get eventsMessage() { return 'android=new UiSelector().text("Sign in to see your events")'; }

	/**
	 * Bottom call to action button of the signed out events state - the sign
	 * in button that hangs at the bottom of the events section.
	 */
	get signInButton() { return 'android=new UiSelector().text("Sign In")'; }

	/**
	 * Bottom call to action button of the signed out favorites state - the add
	 * favorites button that hangs at the bottom of the favorites section.
	 */
	get addFavoritesButton() { return 'android=new UiSelector().text("Add Favorites")'; }

	/**
	 * Location submenu content - the location picker that greets the popup
	 * from the onboarding location prompt.
	 */
	get changeLocationHint() { return '~Change Location'; }
	get popularLocationsHeader() { return 'android=new UiSelector().text("Popular Locations")'; }
	get useCurrentLocation() { return '~Use Current Location'; }

	/**
	 * Opens the Account tab through the bottom navigation bar of the tab
	 * screens and hands the app into the account personalization menu.
	 */
	async openAccountScreen() {
		const accountNav = await this.waitForDisplayed(this.navAccount);
		await expect(accountNav).toBeDisplayed();
		await expect(accountNav).toBeEnabled();
		await accountNav.click();
	}

	/**
	 * Opens the Watchlist tab through the bottom navigation bar and hands the
	 * app into the events watchlist sub page.
	 */
	async openWatchlist() {
		const watchlistNav = await this.waitForDisplayed(this.navWatchlist);
		await expect(watchlistNav).toBeDisplayed();
		await expect(watchlistNav).toBeEnabled();
		await watchlistNav.click();
	}

	/**
	 * Asserts that the account personalization menu is rendered with all of
	 * the submenus the account specs revolve around: inbox, favorites and
	 * location.
	 */
	async expectAccountScreen() {
		const personalizationHeader = await this.waitForDisplayed(this.personalizationHeader);
		await expect(personalizationHeader).toBeDisplayed();
		await expect(personalizationHeader).toBeEnabled();

		await this.expectEntryDisplayed(this.myInboxEntry);
		await this.expectEntryDisplayed(this.favoritesEntry);
		await this.expectEntryDisplayed(this.locationEntry);
	}

	/**
	 * Waits for the account submenu behind the given selector to be displayed
	 * and enabled, then returns the element so the caller can tap through.
	 */
	async expectEntryDisplayed(selector, timeoutMs = 30000) {
		const entry = await this.waitForDisplayed(selector, timeoutMs);
		await expect(entry).toBeDisplayed();
		await expect(entry).toBeEnabled();
		return entry;
	}

	/**
	 * Taps the account personalization submenu behind the given selector and
	 * hands the app into the sub screen that submenu leads to.
	 */
	async openEntry(selector) {
		const entry = await this.expectEntryDisplayed(selector);
		await entry.click();
		return entry;
	}

	/**
	 * Opens the inbox sub page of the account personalization menu and waits
	 * for the signed out inbox state to render.
	 */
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

	/**
	 * Opens the favorites sub page of the account personalization menu and
	 * waits for the signed out favorites state to render.
	 */
	async openFavorites() {
		const entry = await this.expectEntryDisplayed(this.favoritesEntry);
		await entry.click();

		const favoritesTitle = await this.waitForDisplayed(this.favoritesTitle);
		await expect(favoritesTitle).toBeDisplayed();

		const addFavoritesButton = await this.waitForDisplayed(this.addFavoritesButton);
		await expect(addFavoritesButton).toBeDisplayed();
	}

	/**
	 * Opens the location submenu of the account personalization menu and
	 * waits for the location picker to render.
	 */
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

	/**
	 * Switches the app location context through the account location picker -
	 * the same picker the home screen location header hands the app - by typing
	 * the city to personalize against and picking its suggestion.
	 */
	async setLocationTo(city) {
		await this.openLocation();

		const locationInput = await this.waitForDisplayed('android.widget.EditText');
		await locationInput.setValue(city);

		const cityOption = await this.waitForDisplayed('~' + city);
		await cityOption.click();
	}

	/**
	 * Opens the events watchlist sub page and waits for the signed out events
	 * watchlist state to render.
	 */
	async openEventsWatchlist() {
		await this.openWatchlist();

		const eventsTab = await this.waitForDisplayed(this.eventsTab);
		await expect(eventsTab).toBeDisplayed();
		await expect(eventsTab).toBeEnabled();

		const eventsMessage = await this.waitForDisplayed(this.eventsMessage);
		await expect(eventsMessage).toBeDisplayed();
	}

	/**
	 * Hands the watchlist style screen over from the favorites section over to
	 * the events section through the top panel tab switch, then waits for the
	 * signed out events state to render.
	 */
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
