import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Row } from './Row';
import { Swipe } from './Swipe';
import { expectOnlyWebUi } from './noStyle.test-helper';

const WIDTH = 300;

beforeEach(() => {
	vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(WIDTH);
	vi.stubGlobal('innerWidth', 400);
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

type Point = { x: number; y?: number; t?: number };

/** A drag with a finger (or `pointerType`) from the first point through the others; lifted unless `hold`. */
function drag(
	target: Element,
	points: Point[],
	{ pointerType = 'touch', hold = false, cancel = false } = {}
) {
	const [first, ...rest] = points;
	const init = (p: Point) => ({
		pointerId: 1,
		pointerType,
		isPrimary: true,
		clientX: p.x,
		clientY: p.y ?? 100,
		timeStamp: p.t ?? 0
	});
	const fire = (type: string, p: Point) => {
		const event = new PointerEvent(type, { bubbles: true, cancelable: true, ...init(p) });
		// jsdom sets timeStamp itself; the speed is read from it.
		Object.defineProperty(event, 'timeStamp', { value: p.t ?? 0 });
		act(() => {
			target.dispatchEvent(event);
		});
	};
	fire('pointerdown', first!);
	for (const p of rest) fire('pointermove', p);
	if (!hold) fire(cancel ? 'pointercancel' : 'pointerup', points.at(-1)!);
}

function setup(props: Partial<Parameters<typeof Swipe>[0]> = {}) {
	const onSwipe = vi.fn();
	const onPress = vi.fn();
	const view = render(
		<Swipe onSwipe={onSwipe} {...props}>
			<Row title="08:05–09:00" subtitle="Uppdrag A · Möten" onPress={onPress} />
		</Swipe>
	);
	const swipe = view.container.querySelector('kh-swipe')!;
	const row = screen.getByRole('button', { name: /08:05/ });
	return { ...view, onSwipe, onPress, swipe, row };
}

describe('Swipe', () => {
	it("renders web-ui's kh-swipe: the background with the word first, then the row", () => {
		const { container, swipe } = setup();
		expect(swipe).toHaveAttribute('label', 'Radera');
		expect(swipe).toHaveAttribute('data-own-swipe', 'left');
		expect(swipe).not.toHaveAttribute('data-state');
		const [background, row] = [...swipe.children];
		expect(background).toHaveClass('kh-swipe__background');
		expect(background).toHaveAttribute('aria-hidden', 'true');
		expect(background?.querySelector('.kh-swipe__label')).toHaveTextContent('Radera');
		expect(row).toHaveClass('kh-row');
		expectOnlyWebUi(container);
	});

	it('sets tone, icon and the foldout class', () => {
		const { swipe } = setup({ label: 'Dölj', tone: 'hide', icon: 'hide', inFoldout: true });
		expect(swipe).toHaveAttribute('tone', 'hide');
		expect(swipe).toHaveAttribute('icon', 'hide');
		expect(swipe).toHaveAttribute('class', 'kh-swipe--in-foldout');
		expect(swipe.querySelector('.kh-swipe__label')).toHaveTextContent('Dölj');
	});

	it('follows the finger to the left and swipes past a third of the width', () => {
		const { swipe, row, onSwipe, onPress } = setup();
		drag(row, [{ x: 300 }, { x: 290, t: 100 }, { x: 250, t: 400 }], { hold: true });
		expect(swipe).toHaveAttribute('data-state', 'dragging');
		expect(swipe.getAttribute('style')).toBe('--kh-swipe-offset: -50px;');
		expect(swipe).not.toHaveAttribute('data-armed');
		drag(
			row,
			[
				{ x: 250, t: 400 },
				{ x: 190, t: 1000 }
			],
			{ hold: true }
		);
		// The second pointerdown is ignored while the first drag is held, so the offset is still from x = 300.
		expect(swipe.getAttribute('style')).toBe('--kh-swipe-offset: -110px;');
		expect(swipe).toHaveAttribute('data-armed');
		act(() => {
			row.dispatchEvent(
				new PointerEvent('pointerup', { bubbles: true, pointerId: 1, clientX: 190 })
			);
		});
		expect(onSwipe).toHaveBeenCalledTimes(1);
		expect(onPress).not.toHaveBeenCalled();
		expect(swipe).toHaveAttribute('data-state', 'returning');
		expect(swipe).not.toHaveAttribute('style');
		expect(swipe).not.toHaveAttribute('data-armed');
	});

	it('glides back without a swipe when a slow drag stops short of a third', () => {
		const { swipe, row, onSwipe } = setup();
		drag(row, [{ x: 300 }, { x: 280, t: 200 }, { x: 220, t: 2000 }]);
		expect(onSwipe).not.toHaveBeenCalled();
		expect(swipe).toHaveAttribute('data-state', 'returning');
		fireEvent.transitionEnd(swipe.querySelector('.kh-swipe__background')!);
		expect(swipe).toHaveAttribute('data-state', 'returning');
		fireEvent.transitionEnd(row);
		expect(swipe).not.toHaveAttribute('data-state');
	});

	it('swipes after a fast drag, but never under 40 px', () => {
		const fast = setup();
		drag(fast.row, [{ x: 300 }, { x: 288, t: 10 }, { x: 255, t: 50 }]);
		expect(fast.onSwipe).toHaveBeenCalledTimes(1);
		fast.unmount();

		const short = setup();
		drag(short.row, [{ x: 300 }, { x: 288, t: 10 }, { x: 270, t: 20 }]);
		expect(short.onSwipe).not.toHaveBeenCalled();
	});

	it('leaves scrolling, a swipe to the right and the mouse alone', () => {
		const { swipe, row, onSwipe } = setup();
		drag(row, [
			{ x: 200, y: 100 },
			{ x: 195, y: 160 },
			{ x: 100, y: 200 }
		]);
		drag(row, [{ x: 100 }, { x: 150 }, { x: 300 }]);
		drag(row, [{ x: 300 }, { x: 290 }, { x: 100 }], { pointerType: 'mouse' });
		expect(onSwipe).not.toHaveBeenCalled();
		expect(swipe).not.toHaveAttribute('data-state');
		expect(swipe).not.toHaveAttribute('style');
	});

	it('forgets an undecided touch whose pointerup never came', () => {
		const { row, onSwipe } = setup();
		drag(row, [{ x: 300 }, { x: 295 }], { hold: true });
		drag(row, [{ x: 300 }, { x: 290 }, { x: 150 }]);
		expect(onSwipe).toHaveBeenCalledTimes(1);
	});

	it('starts no swipe at the screen edge, in a text field or when disabled', () => {
		const edge = setup();
		drag(edge.row, [{ x: 390 }, { x: 380 }, { x: 100 }]);
		expect(edge.onSwipe).not.toHaveBeenCalled();
		edge.unmount();

		const onSwipe = vi.fn();
		const view = render(
			<Swipe onSwipe={onSwipe}>
				<div className="kh-row">
					<input aria-label="Anteckning" />
				</div>
			</Swipe>
		);
		drag(screen.getByLabelText('Anteckning'), [{ x: 300 }, { x: 290 }, { x: 100 }]);
		expect(onSwipe).not.toHaveBeenCalled();
		view.unmount();

		const disabled = setup({ isDisabled: true });
		drag(disabled.row, [{ x: 300 }, { x: 290 }, { x: 100 }]);
		expect(disabled.onSwipe).not.toHaveBeenCalled();
		expect(disabled.swipe).not.toHaveAttribute('data-own-swipe');
	});

	it('does not swipe when the browser cancels the pointer', () => {
		const { swipe, row, onSwipe } = setup();
		drag(row, [{ x: 300 }, { x: 290 }, { x: 100 }], { cancel: true });
		expect(onSwipe).not.toHaveBeenCalled();
		expect(swipe).toHaveAttribute('data-state', 'returning');
	});

	it('clears the returning state even without a transitionend', () => {
		vi.useFakeTimers();
		const { swipe, row } = setup();
		drag(row, [{ x: 300 }, { x: 290 }, { x: 250 }]);
		expect(swipe).toHaveAttribute('data-state', 'returning');
		act(() => {
			vi.advanceTimersByTime(300);
		});
		expect(swipe).not.toHaveAttribute('data-state');
	});

	it('does not press the row after a drag, but a tap still does', async () => {
		const { row, onPress } = setup();
		drag(row, [{ x: 300 }, { x: 290 }, { x: 280 }]);
		fireEvent.click(row);
		expect(onPress).not.toHaveBeenCalled();
		await userEvent.setup().click(row);
		expect(onPress).toHaveBeenCalledTimes(1);
	});

	it('puts the row back when it is disabled mid-drag', () => {
		const onSwipe = vi.fn();
		const view = render(
			<Swipe onSwipe={onSwipe}>
				<Row title="Lucka" />
			</Swipe>
		);
		const swipe = view.container.querySelector('kh-swipe')!;
		drag(swipe.lastElementChild!, [{ x: 300 }, { x: 290 }, { x: 200 }], { hold: true });
		expect(swipe).toHaveAttribute('data-state', 'dragging');
		view.rerender(
			<Swipe onSwipe={onSwipe} isDisabled>
				<Row title="Lucka" />
			</Swipe>
		);
		expect(swipe).not.toHaveAttribute('data-state');
		expect(swipe).not.toHaveAttribute('style');
	});

	it('swipes the inner row in a foldout, not the row around it', () => {
		const outer = vi.fn();
		const inner = vi.fn();
		render(
			<Swipe onSwipe={outer}>
				<div>
					<Swipe inFoldout onSwipe={inner}>
						<Row title="Inre" />
					</Swipe>
				</div>
			</Swipe>
		);
		drag(screen.getByText('Inre'), [{ x: 300 }, { x: 290 }, { x: 100 }]);
		expect(inner).toHaveBeenCalledOnce();
		expect(outer).not.toHaveBeenCalled();
	});

	it('does not count a finger that has stopped as fast', () => {
		const { row, onSwipe } = setup();
		drag(row, [{ x: 300 }, { x: 288, t: 10 }, { x: 255, t: 50 }], { hold: true });
		const up = new PointerEvent('pointerup', { bubbles: true, pointerId: 1, clientX: 255 });
		Object.defineProperty(up, 'timeStamp', { value: 2000 });
		act(() => {
			row.dispatchEvent(up);
		});
		expect(onSwipe).not.toHaveBeenCalled();
	});

	it("ends React Aria's press when the drag is decided, so that the next tap counts", () => {
		const cancelled = vi.fn();
		document.addEventListener('pointercancel', cancelled);
		const { row } = setup();
		drag(row, [{ x: 300 }, { x: 295 }], { hold: true });
		expect(cancelled).not.toHaveBeenCalled();
		drag(row, [{ x: 300 }, { x: 290 }, { x: 250 }], { hold: true });
		expect(cancelled).toHaveBeenCalledOnce();
		expect((cancelled.mock.calls[0]![0] as PointerEvent).pointerId).toBe(1);
		document.removeEventListener('pointercancel', cancelled);
	});

	it('swallows only the click of the drag itself', () => {
		vi.useFakeTimers();
		const onClick = vi.fn();
		render(
			<Swipe onSwipe={() => {}}>
				<div className="kh-row">
					<input type="checkbox" aria-label="Klar" onClick={onClick} />
					<span>Rad</span>
				</div>
			</Swipe>
		);
		const box = screen.getByLabelText('Klar');
		const swipeRow = () => drag(screen.getByText('Rad'), [{ x: 300 }, { x: 290 }, { x: 250 }]);
		swipeRow();
		fireEvent.pointerDown(box, { pointerId: 2, pointerType: 'touch', isPrimary: true });
		fireEvent.click(box);
		expect(onClick).toHaveBeenCalledTimes(1);
		// Without a pointer (Enter or Space), once the row is back.
		swipeRow();
		act(() => {
			vi.advanceTimersByTime(300);
		});
		fireEvent.click(box);
		expect(onClick).toHaveBeenCalledTimes(2);
	});

	it('clears the returning state when it is disabled on its way back', () => {
		const row = <Row title="Lucka" />;
		const view = render(<Swipe onSwipe={() => {}}>{row}</Swipe>);
		const swipe = view.container.querySelector('kh-swipe')!;
		drag(swipe.lastElementChild!, [{ x: 300 }, { x: 290 }, { x: 100 }]);
		expect(swipe).toHaveAttribute('data-state', 'returning');
		view.rerender(
			<Swipe onSwipe={() => {}} isDisabled>
				{row}
			</Swipe>
		);
		expect(swipe).not.toHaveAttribute('data-state');
	});
});
