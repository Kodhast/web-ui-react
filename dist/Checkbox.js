import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { useCheckbox } from 'react-aria/useCheckbox';
import { useToggleState } from 'react-stately/useToggleState';
import { cx } from './cx.js';
/** React Aria's checkbox behaviour on web-ui's own `<input class="kh-check">`, which a hidden input could not carry. */
function useKhCheck(props, hasText) {
    const ref = useRef(null);
    const state = useToggleState(props);
    // `children` only tells React Aria that the text comes from a wrapping label, so it does not ask for aria-label.
    const { inputProps } = useCheckbox({ ...props, children: hasText || undefined }, state, ref);
    return { ref, inputProps };
}
/** web-ui's `.kh-check` alone, e.g. as `leading` in a `Row` that opens something. For a row to tick, use `CheckRow`. */
export function Checkbox(props) {
    const { ref, inputProps } = useKhCheck(props, false);
    return _jsx("input", { ...inputProps, ref: ref, className: "kh-check" });
}
/** web-ui's `.kh-check-row` (android-ui's CheckRow): the whole row is the label, so a press anywhere ticks. */
export function CheckRow({ title, subtitle, trailing, plain = false, accentClass, ...props }) {
    const { ref, inputProps } = useKhCheck(props, true);
    return (_jsxs("label", { className: cx('kh-row', 'kh-check-row', plain && 'kh-check-row--plain', accentClass && 'kh-row--accent', accentClass), children: [_jsx("span", { className: "kh-row__leading", children: _jsx("input", { ...inputProps, ref: ref, className: "kh-check" }) }), _jsxs("span", { className: "kh-row__text", children: [_jsx("span", { className: "kh-row__title", children: title }), subtitle !== undefined && _jsx("span", { className: "kh-row__subtitle", children: subtitle })] }), trailing !== undefined && _jsx("span", { className: "kh-row__trailing", children: trailing })] }));
}
