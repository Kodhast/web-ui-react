import { type ReactNode } from 'react';
import { type AriaCheckboxProps } from 'react-aria/useCheckbox';
/** The state props shared by `Checkbox` and `CheckRow`. */
export interface CheckboxStateProps extends Pick<AriaCheckboxProps, 'isSelected' | 'defaultSelected' | 'onChange' | 'isDisabled' | 'isReadOnly' | 'name' | 'value'> {
    /** The accessible name when no text is shown (`Checkbox` alone); `CheckRow` is named by its title. */
    'aria-label'?: string;
}
export interface CheckboxProps extends CheckboxStateProps {
    'aria-label': string;
}
/** web-ui's `.kh-check` alone, e.g. as `leading` in a `Row` that opens something. For a row to tick, use `CheckRow`. */
export declare function Checkbox(props: CheckboxProps): import("react").JSX.Element;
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
export declare function CheckRow({ title, subtitle, trailing, plain, accentClass, ...props }: CheckRowProps): import("react").JSX.Element;
