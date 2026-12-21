import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Steps } from './Steps';
import { expectOnlyWebUi } from './noStyle.test-helper';

const names = ['Stäm av', 'Konsultbolaget', 'Kund A', 'Klart'];

describe('Steps', () => {
	it('is an ordered list of numbered steps', () => {
		render(<Steps steps={names} current={0} aria-label="Veckans steg" />);
		const list = screen.getByRole('list', { name: 'Veckans steg' });
		expect(list.tagName).toBe('OL');
		expect(list).toHaveAttribute('class', 'kh-steps');
		const items = screen.getAllByRole('listitem');
		expect(items.map((item) => item.textContent)).toEqual([
			'1 Stäm av',
			'2 Konsultbolaget',
			'3 Kund A',
			'4 Klart'
		]);
	});

	it('marks the active step and the done ones with the tone', () => {
		render(<Steps steps={names} current={1} doneTone="ton-gron" />);
		const [first, second, third, fourth] = screen.getAllByRole('listitem');
		expect(first).toHaveAttribute('class', 'kh-steps__step kh-steps__step--done ton-gron');
		expect(first).not.toHaveAttribute('aria-current');
		expect(second).toHaveAttribute('class', 'kh-steps__step');
		expect(second).toHaveAttribute('aria-current', 'step');
		expect(third).toHaveAttribute('class', 'kh-steps__step');
		expect(third).not.toHaveAttribute('aria-current');
		expect(fourth).not.toHaveAttribute('aria-current');
	});

	it('has the done class without a tone when none is given', () => {
		render(<Steps steps={names} current={1} />);
		expect(screen.getAllByRole('listitem')[0]).toHaveAttribute(
			'class',
			'kh-steps__step kh-steps__step--done'
		);
	});

	it('marks every step done, and none active, when current is the step count or more', () => {
		for (const current of [names.length, names.length + 3]) {
			const { unmount } = render(<Steps steps={names} current={current} doneTone="ton-gron" />);
			for (const item of screen.getAllByRole('listitem')) {
				expect(item).toHaveAttribute('class', 'kh-steps__step kh-steps__step--done ton-gron');
				expect(item).not.toHaveAttribute('aria-current');
			}
			unmount();
		}
	});

	it('sets no style and no class outside web-ui and the tone', () => {
		const { container } = render(<Steps steps={names} current={2} doneTone="ton-gron" />);
		expectOnlyWebUi(container, ['ton-gron']);
	});
});
