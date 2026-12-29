import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox, CheckRow } from './Checkbox';
import { Row } from './Row';
import { expectOnlyWebUi } from './noStyle.test-helper';

describe('Checkbox', () => {
	it("is web-ui's own input", () => {
		render(<Checkbox aria-label="Mjölk" />);
		const control = screen.getByRole('checkbox', { name: 'Mjölk' });
		expect(control.tagName).toBe('INPUT');
		expect(control).toHaveAttribute('class', 'kh-check');
		expect(control).not.toBeChecked();
	});

	it('toggles with space and reports the value', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<Checkbox aria-label="Mjölk" onChange={onChange} />);
		const control = screen.getByRole('checkbox', { name: 'Mjölk' });
		await user.tab();
		expect(control).toHaveFocus();
		await user.keyboard(' ');
		expect(control).toBeChecked();
		expect(onChange).toHaveBeenLastCalledWith(true);
		await user.keyboard(' ');
		expect(control).not.toBeChecked();
		expect(onChange).toHaveBeenLastCalledWith(false);
	});

	it('is controlled by isSelected', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<Checkbox aria-label="Fast" isSelected onChange={onChange} />);
		const control = screen.getByRole('checkbox', { name: 'Fast' });
		await user.click(control);
		expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
		expect(control).toBeChecked();
	});

	it('does not toggle when disabled', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<Checkbox aria-label="Låst" isDisabled onChange={onChange} />);
		const control = screen.getByRole('checkbox', { name: 'Låst' });
		expect(control).toBeDisabled();
		await user.click(control);
		expect(onChange).not.toHaveBeenCalled();
	});
});

describe('CheckRow', () => {
	it('has the markup of web-ui: a label row with the tick first, the text and what follows', () => {
		const { container } = render(
			<CheckRow title="Solkräm" subtitle="1 tub" trailing="Ändrad" defaultSelected />
		);
		const row = container.firstElementChild!;
		expect(row.tagName).toBe('LABEL');
		expect(row).toHaveAttribute('class', 'kh-row kh-check-row');
		expect([...row.children].map((child) => child.className)).toEqual([
			'kh-row__leading',
			'kh-row__text',
			'kh-row__trailing'
		]);
		expect(row.querySelector('.kh-row__leading > .kh-check')).toBeChecked();
		expect(row.querySelector('.kh-row__title')).toHaveTextContent('Solkräm');
		expect(row.querySelector('.kh-row__subtitle')).toHaveTextContent('1 tub');
		expect(screen.getByRole('checkbox', { name: /Solkräm/ })).toBeChecked();
	});

	it('leaves out the subtitle and the trailing part when not given', () => {
		const { container } = render(<CheckRow title="Solkräm" />);
		expect(container.querySelector('.kh-row__subtitle')).toBeNull();
		expect(container.querySelector('.kh-row__trailing')).toBeNull();
	});

	it('ticks when the text is pressed, as the whole row is the label', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(<CheckRow title="Solkräm" onChange={onChange} />);
		await user.click(screen.getByText('Solkräm'));
		expect(screen.getByRole('checkbox')).toBeChecked();
		expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
	});

	it('does not tick when disabled', async () => {
		const user = userEvent.setup();
		render(<CheckRow title="Låst" isDisabled />);
		await user.click(screen.getByText('Låst'));
		expect(screen.getByRole('checkbox')).not.toBeChecked();
	});

	it('takes the plain look and the accent class', () => {
		const { container } = render(<CheckRow title="Ta med" plain accentClass="accent-bla" />);
		expect(container.firstElementChild).toHaveAttribute(
			'class',
			'kh-row kh-check-row kh-check-row--plain kh-row--accent accent-bla'
		);
	});

	it('sets no style and no class outside web-ui', () => {
		const { container } = render(
			<>
				<Row title="A" leading={<Checkbox aria-label="A" />} />
				<CheckRow title="B" subtitle="b" trailing="c" plain />
				<CheckRow title="C" isDisabled defaultSelected />
			</>
		);
		expectOnlyWebUi(container);
	});
});
