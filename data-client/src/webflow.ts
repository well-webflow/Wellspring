const API = 'https://api.webflow.com/v2';

export class WebflowError extends Error {
	constructor(
		public status: number,
		message: string,
	) {
		super(message);
		this.name = 'WebflowError';
	}
}

export class TokenRevokedError extends Error {
	constructor() {
		super('OAuth token has been revoked');
		this.name = 'TokenRevokedError';
	}
}

/**
 * The site already has this displayName + version registered, but with a different integrity
 * hash or URL than the pin. Webflow cannot update or delete a registration, so applying it would
 * put the old hash on the page while the Worker believes it pinned the new one. The fix is a new
 * version, not a retry.
 */
export class StaleRegistrationError extends Error {
	constructor(
		public registered: { integrityHash?: string; hostedLocation?: string },
		public pinned: { integrityHash: string; hostedLocation: string },
	) {
		super(
			`Registered script differs from the pin: integrity ${registered.integrityHash} vs ${pinned.integrityHash}, ` +
				`location ${registered.hostedLocation} vs ${pinned.hostedLocation}`,
		);
		this.name = 'StaleRegistrationError';
	}
}

async function wf<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
	const res = await fetch(`${API}${path}`, {
		...init,
		headers: {
			Authorization: `Bearer ${token}`,
			'Content-Type': 'application/json',
			accept: 'application/json',
		},
	});

	if (!res.ok) {
		// 401 on a previously valid token means it's been revoked
		if (res.status === 401) {
			throw new TokenRevokedError();
		}
		throw new WebflowError(res.status, `${init.method ?? 'GET'} ${path} → ${res.status}: ${await res.text()}`);
	}
	return res.json() as Promise<T>;
}

/**
 * Checks whether an access token is still valid. Only a 401 counts as revoked;
 * any other failure is treated as transient so we never drop a working install.
 */
export async function isTokenRevoked(token: string): Promise<boolean> {
	const res = await fetch(`${API}/token/introspect`, {
		headers: { Authorization: `Bearer ${token}`, accept: 'application/json' },
	});
	return res.status === 401;
}

export type ScriptLocation = 'header' | 'footer';

export interface RegisteredScript {
	id: string;
	displayName: string;
	version: string;
	hostedLocation?: string;
	integrityHash?: string;
	canCopy?: boolean;
}

export interface AppliedScript {
	id: string;
	location: ScriptLocation;
	version: string;
	attributes?: Record<string, string>;
}

export async function listRegisteredScripts(token: string, siteId: string): Promise<RegisteredScript[]> {
	const { registeredScripts } = await wf<{ registeredScripts?: RegisteredScript[] }>(token, `/sites/${siteId}/registered_scripts`);
	return registeredScripts ?? [];
}

interface RegisterOptions {
	hostedLocation: string;
	integrityHash: string;
	displayName: string;
	version: string;
	canCopy?: boolean;
}

/**
 * Registers a hosted script, or returns the existing registration if it's already there.
 *
 * Webflow keys a registration on displayName + version and won't overwrite one, so a new
 * version registers alongside the old rather than replacing it. The derived `id` comes from
 * the display name, so every version of a script shares one id — which is what lets
 * applyScript swap an old version out for a new one.
 */
export async function ensureScriptRegistered(token: string, siteId: string, opts: RegisterOptions): Promise<RegisteredScript> {
	const matches = (s: RegisteredScript) => s.displayName === opts.displayName && s.version === opts.version;

	// A registration can't be overwritten, so one made before the pin's hash or URL changed stays
	// as it was. Using it would apply the old values silently; stop instead. A field the list
	// leaves out is not treated as a difference.
	const checkCurrent = (s: RegisteredScript): RegisteredScript => {
		const staleHash = s.integrityHash !== undefined && s.integrityHash !== opts.integrityHash;
		const staleLocation = s.hostedLocation !== undefined && s.hostedLocation !== opts.hostedLocation;
		if (staleHash || staleLocation) throw new StaleRegistrationError(s, opts);
		return s;
	};

	const existing = (await listRegisteredScripts(token, siteId)).find(matches);
	if (existing) return checkCurrent(existing);

	try {
		return await wf<RegisteredScript>(token, `/sites/${siteId}/registered_scripts/hosted`, {
			method: 'POST',
			body: JSON.stringify({
				hostedLocation: opts.hostedLocation,
				integrityHash: opts.integrityHash,
				displayName: opts.displayName,
				version: opts.version,
				canCopy: opts.canCopy ?? true,
			}),
		});
	} catch (err) {
		// Webflow doesn't document a status for "already registered", so re-read on any API
		// error: if the registration is there we lost a race, and anything else still throws.
		if (err instanceof WebflowError) {
			const found = (await listRegisteredScripts(token, siteId)).find(matches);
			if (found) return checkCurrent(found);
		}
		throw err;
	}
}

type Target = { type: 'site' | 'page'; id: string };

const customCodePath = (t: Target) => (t.type === 'site' ? `/sites/${t.id}/custom_code` : `/pages/${t.id}/custom_code`);

export async function getAppliedScripts(token: string, target: Target): Promise<AppliedScript[]> {
	try {
		const body = await wf<{ scripts?: AppliedScript[] }>(token, customCodePath(target));
		return body.scripts ?? [];
	} catch (err) {
		if (err instanceof WebflowError && err.status === 404) return [];
		throw err;
	}
}

export async function applyScript(
	token: string,
	target: Target,
	script: { id: string; version: string; location: ScriptLocation; attributes?: Record<string, string> },
): Promise<void> {
	const existing = await getAppliedScripts(token, target);

	const entry = {
		id: script.id,
		location: script.location,
		version: script.version,
		...(script.attributes ? { attributes: script.attributes } : {}),
	};

	// The PUT replaces the whole list, so everything that should stay applied is resent
	const merged = [...existing.filter((s) => s.id !== script.id), entry];

	await wf(token, customCodePath(target), {
		method: 'PUT',
		body: JSON.stringify({ scripts: merged }),
	});

	const after = await getAppliedScripts(token, target);

	if (!after.some((s) => s.id === script.id)) {
		throw new Error(`PUT succeeded but ${script.id} is not in the applied list`);
	}
}

/**
 * Removes every applied script whose id contains `pattern` from one target, in a single PUT,
 * and returns how many entries were actually removed.
 *
 * All matches go in one request rather than one per id: the PUT replaces the whole list, so
 * removing them one at a time would re-send the others on every call for no reason.
 */
export async function removeScriptsMatching(token: string, target: Target, pattern: string): Promise<number> {
	const existing = await getAppliedScripts(token, target);
	const keep = existing.filter((s) => !s.id.includes(pattern));
	const removed = existing.length - keep.length;

	if (removed === 0) return 0;

	await wf(token, customCodePath(target), {
		method: 'PUT',
		body: JSON.stringify({ scripts: keep }),
	});

	return removed;
}

interface Page {
	id: string;
	siteId: string;
	title: string;
}

/** Get all pages for a site */
export async function listPages(token: string, siteId: string): Promise<Page[]> {
	const { pages } = await wf<{ pages: Page[] }>(token, `/sites/${siteId}/pages`);
	return pages;
}

/**
 * Remove a script from the site and all its pages.
 * This is the cleanup function for uninstall/revocation.
 */
export async function removeScriptEverywhere(token: string, siteId: string, scriptIdPattern: string): Promise<number> {
	let removedCount = 0;

	// Remove from site-level
	const removedFromSite = await removeScriptsMatching(token, { type: 'site', id: siteId }, scriptIdPattern);
	if (removedFromSite > 0) {
		console.log(`Removed ${removedFromSite} script(s) from site ${siteId}`);
		removedCount += removedFromSite;
	}

	// Remove from all pages
	const pages = await listPages(token, siteId);
	console.log(`Checking ${pages.length} pages for Waterfall scripts...`);

	for (const page of pages) {
		try {
			const removedFromPage = await removeScriptsMatching(token, { type: 'page', id: page.id }, scriptIdPattern);
			if (removedFromPage > 0) {
				console.log(`Removed ${removedFromPage} script(s) from page ${page.id} (${page.title})`);
				removedCount += removedFromPage;
			}
		} catch (err) {
			// A revoked token means stop calling the API entirely
			if (err instanceof TokenRevokedError) throw err;
			// Continue if a page fails (might be deleted, etc.)
			console.warn(`Failed to check/clean page ${page.id}:`, err);
		}
	}

	return removedCount;
}
