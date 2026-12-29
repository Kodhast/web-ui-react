import { useRef, type ReactNode } from 'react';
import { useCheckbox, type AriaCheckboxProps } from 'react-aria/useCheckbox';
import { useToggleState } from 'react-stately/useToggleState';
import { cx } from './cx.js';

/** The state props shared by `Checkbox` and `CheckRow`. */
export interface CheckboxStateProps extends Pick<
	AriaCheckboxProps,
	'isSelected' | 'defaultSelected' | 'onChange' | 'isDisabled' | 'isReadOnly' | 'name' | 'value'
> {
	/** The accessible name when no text is shown (`Checkbox` alone); `CheckRow` is named by its title. */
	'aria-label'?: string;
}

/** React Aria's checkbox behaviour on web-ui's own `<input class="kh-check">`, which a hidden input could not carry. */
function useKhCheck(props: CheckboxStateProps, hasText: boolean) {
	const ref = useRef<HTMLInputElement>(null);
	const state = useToggleState(props);
	// `children` only tells React Aria that the text comes from a wrapping label, so it does not ask for aria-label.
	const { inputProps } = useCheckbox({ ...props, children: hasText || undefined }, state, ref);
	return { ref, inputProps };
}

export interface CheckboxProps extends CheckboxStateProps {
	'aria-label': string;
}

/** web-ui's `.kh-check` alone, e.g. as `leading` in a `Row` that opens something. For a row to tick, use `CheckRow`. */
export function Checkbox(props: CheckboxProps) {
	const { ref, inputProps } = useKhCheck(props, false);
	return <input {...inputProps} ref={ref} className="kh-check" />;
}

export interface CheckRowProps extends CheckboxStateProps {
	title: ReactNode;
	subtitle?: ReactNode;
	/** After the text: a value or a pill. */
	trailing?: ReactNode;
	/** The tick means "include", not "done": no strike-through and no tint (`kh-check-row--plain`). */
	plain?: boolean;
	/** The stripe at the start, as in `Row`: the app's class that sets `--kh-accent`. */
	accentClass?: string;
}

/** web-ui's `.kh-check-row` (android-ui's CheckRow): the whole row is the label, so a press anywhere ticks. */
export function CheckRow({
	title,
	subtitle,
	trailing,
	plain = false,
	accentClass,
	...props
}: CheckRowProps) {
	const { ref, inputProps } = useKhCheck(props, true);
	return (
		<label
			className={cx(
				'kh-row',
				'kh-check-row',
				plain && 'kh-check-row--plain',
				accentClass && 'kh-row--accent',
				accentClass
			)}
		>
			<span className="kh-row__leading">
				<input {...inputProps} ref={ref} className="kh-check" />
			</span>
			<span className="kh-row__text">
				<span className="kh-row__title">{title}</span>
				{subtitle !== undefined && <span className="kh-row__subtitle">{subtitle}</span>}
			</span>
			{trailing !== undefined && <span className="kh-row__trailing">{trailing}</span>}
		</label>
	);
}
