import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isNewer, resetAppUpdate, UPDATE_INTERVAL, useAppUpdate } from './AppUpdate';
import { Header } from './Header';

function Probe({ version = '1.9.2' }: { version?: string }) {
	const update = useAppUpdate({ url: '/version.json', version });
	return <p>{update ?? 'ingen'}</p>;
}

const answer = (body: unknown, ok = true) =>
	vi.fn(async () => ({ ok, json: async () => body }) as Response);

describe('useAppUpdate', () => {
	beforeEach(() => {
		resetAppUpdate();
		vi.useFakeTimers({ toFake: ['Date'] });
		vi.setSystemTime(new Date('2026-12-01T20:00:00Z'));
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('compares the versions number by number', () => {
		expect(isNewer('1.10.0', '1.9.2')).toBe(true);
		expect(isNewer('v2.0.0', '1.99.9')).toBe(true);
		expect(isNewer('1.9.2', '1.9.2')).toBe(false);
		expect(isNewer('1.9', '1.9.0')).toBe(false);
		expect(isNewer('1.8.9', '1.9.0')).toBe(false);
	});

	it('answers the newer version, asking without the cache', async () => {
		const fetch = answer({ version: '1.10.0' });
		vi.stubGlobal('fetch', fetch);
		render(<Probe />);
		expect(await screen.findByText('1.10.0')).toBeInTheDocument();
		expect(fetch).toHaveBeenCalledWith('/version.json', { cache: 'no-store' });
	});

	it('asks at most once an hour, also when a view mounts again or the page comes back', async () => {
		const fetch = answer({ version: '1.10.0' });
		vi.stubGlobal('fetch', fetch);
		const first = render(<Probe />);
		await screen.findByText('1.10.0');
		first.unmount();
		render(<Probe />);
		expect(await screen.findByText('1.10.0')).toBeInTheDocument();
		await act(async () => {
			window.dispatchEvent(new Event('focus'));
		});
		expect(fetch).toHaveBeenCalledOnce();
		vi.setSystemTime(Date.now() + UPDATE_INTERVAL);
		await act(async () => {
			window.dispatchEvent(new Event('focus'));
		});
		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it('gives nothing for the same or an older version, an error or no connection', async () => {
		for (const fetch of [
			answer({ version: '1.9.2' }),
			answer({ version: '1.0.0' }),
			answer({}, false),
			vi.fn(async () => {
				throw new TypeError('offline');
			})
		]) {
			resetAppUpdate();
			vi.stubGlobal('fetch', fetch);
			const { unmount } = render(<Probe />);
			await act(async () => {
				await Promise.resolve();
			});
			expect(screen.getByText('ingen')).toBeInTheDocument();
			unmount();
		}
	});
});

describe('Header update', () => {
	it('puts the dot after the version only with update', () => {
		const { container, rerender } = render(<Header title="Idag" version="1.9.2" />);
		expect(container.querySelector('.kh-header__version')).not.toHaveAttribute('data-update');
		rerender(<Header title="Idag" version="1.9.2" update />);
		expect(container.querySelector('.kh-header__version')).toHaveAttribute('data-update', '');
	});
});
