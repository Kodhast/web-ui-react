import { useEffect, useState } from 'react';

/** "1.10.0" > "1.9.2": the numbers are compared one at a time; what is not a number counts as 0. */
export function isNewer(candidate: string, current: string): boolean {
	const parts = (version: string) =>
		version
			.replace(/^v/, '')
			.split('.')
			.map((part) => parseInt(part, 10) || 0);
	const a = parts(candidate);
	const b = parts(current);
	for (let i = 0; i < Math.max(a.length, b.length); i++) {
		const x = a[i] ?? 0;
		const y = b[i] ?? 0;
		if (x !== y) return x > y;
	}
	return false;
}

/** At most one question an hour (android-ui's rememberAppUpdate), the same as web-ui's kh-account-menu. */
export const UPDATE_INTERVAL = 60 * 60 * 1000;

interface Known {
	at: number;
	version: string | null;
	pending: Promise<string | null> | null;
}

// Shared by every hook on the page, so that a view that mounts again does not ask again within the hour.
const known = new Map<string, Known>();

/** For the tests: forget what has been asked. */
export function resetAppUpdate() {
	known.clear();
}

async function check(url: string, current: string): Promise<string | null> {
	const entry = known.get(url) ?? { at: -Infinity, version: null, pending: null };
	known.set(url, entry);
	if (entry.pending) return entry.pending;
	if (Date.now() - entry.at < UPDATE_INTERVAL) return entry.version;
	entry.at = Date.now();
	entry.pending = (async () => {
		try {
			const response = await fetch(url, { cache: 'no-store' });
			if (response.ok) {
				const { version } = (await response.json()) as { version?: unknown };
				if (typeof version === 'string' && isNewer(version, current)) entry.version = version;
			}
		} catch {
			// Without a connection or without the file: no new version.
		} finally {
			entry.pending = null;
		}
		return entry.version;
	})();
	return entry.pending;
}

export interface AppUpdateOptions {
	/** The app's `version.json`, which answers `{ "version": "1.17.0" }`. */
	url: string;
	/** The version that runs. */
	version: string;
}

/**
 * android-ui's UpdateChecker and rememberAppUpdate for the web, as web-ui's kh-account-menu: asks `url` when the
 * page shows and when it comes back to the front, at most once an hour (`cache: no-store`), and answers the
 * newer version or `null`. An error gives `null`. Feeds `AccountMenu`'s `update`, `Header`'s `update` and the
 * app's snackbar "Ny version X finns · Ladda om".
 */
export function useAppUpdate({ url, version }: AppUpdateOptions): string | null {
	const [update, setUpdate] = useState<string | null>(null);
	useEffect(() => {
		let alive = true;
		const ask = () => {
			if (document.visibilityState !== 'visible') return;
			void check(url, version).then((newer) => {
				if (alive && newer) setUpdate(newer);
			});
		};
		ask();
		document.addEventListener('visibilitychange', ask);
		window.addEventListener('focus', ask);
		return () => {
			alive = false;
			document.removeEventListener('visibilitychange', ask);
			window.removeEventListener('focus', ask);
		};
	}, [url, version]);
	return update;
}
