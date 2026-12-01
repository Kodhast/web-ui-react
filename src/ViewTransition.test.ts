import { afterEach, describe, expect, it, vi } from 'vitest';
import { changeView } from './ViewTransition';

describe('changeView', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		Reflect.deleteProperty(document, 'startViewTransition');
	});

	it('runs the update in a view transition of the given type', () => {
		const start = vi.fn((options: StartViewTransitionOptions) => {
			options.update?.();
			return {} as ViewTransition;
		});
		Object.defineProperty(document, 'startViewTransition', { value: start, configurable: true });
		const update = vi.fn();

		changeView('kh-forward', update);

		expect(start).toHaveBeenCalledWith(expect.objectContaining({ types: ['kh-forward'] }));
		expect(update).toHaveBeenCalledOnce();
	});

	it('just runs the update without view transitions', () => {
		const update = vi.fn();
		changeView('kh-back', update);
		expect(update).toHaveBeenCalledOnce();
	});

	it('just runs the update with reduced motion', () => {
		const start = vi.fn();
		Object.defineProperty(document, 'startViewTransition', { value: start, configurable: true });
		vi.stubGlobal('matchMedia', () => ({ matches: true }));
		const update = vi.fn();

		changeView('kh-forward', update);

		expect(start).not.toHaveBeenCalled();
		expect(update).toHaveBeenCalledOnce();
	});
});
