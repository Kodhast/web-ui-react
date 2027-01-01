import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
/**
 * web-ui's `.kh-segmented` (android-ui's AppSegmentedChoice): one choice at a time, always one chosen.
 * React Aria's toggle button group gives `role="radiogroup"` and `role="radio"` with `aria-checked`, which is
 * what web-ui's CSS reads. The arrow keys move the choice with the focus, as in a native radio group.
 */
export function SegmentedChoice({ options, value, defaultValue, onChange, isDisabled, ...labels }) {
    // Uncontrolled when `value` is not given; the focus-follows-choice below needs the state either way.
    const [inner, setInner] = useState(defaultValue);
    const current = value ?? inner;
    const select = (next) => {
        setInner(next);
        onChange?.(next);
    };
    // Whether the last thing the user did was press an arrow key. Captured on the window, so before React Aria moves
    // the focus for that key.
    const byArrow = useRef(false);
    useEffect(() => {
        const onKeyDown = (event) => {
            byArrow.current = event.key.startsWith('Arrow');
        };
        const onPointerDown = () => {
            byArrow.current = false;
        };
        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('pointerdown', onPointerDown, true);
        return () => {
            window.removeEventListener('keydown', onKeyDown, true);
            window.removeEventListener('pointerdown', onPointerDown, true);
        };
    }, []);
    return (_jsx(ToggleButtonGroup, { ...labels, className: "kh-segmented", selectionMode: "single", disallowEmptySelection: true, selectedKeys: current === undefined ? [] : [current], onSelectionChange: (keys) => {
            const [next] = keys;
            if (next !== undefined)
                select(String(next));
        }, isDisabled: isDisabled, children: options.map((option) => (_jsx(ToggleButton, { id: option.value, isDisabled: option.isDisabled, className: "", onFocus: (event) => {
                // An arrow key moved the focus from another segment: the choice follows it. Tab into the group
                // can also move it between segments (React Aria returns to the last focused one); that is no choice.
                if (!byArrow.current)
                    return;
                const from = event.relatedTarget;
                const group = event.currentTarget.closest('[role="radiogroup"]');
                if (from instanceof Element && group?.contains(from))
                    select(option.value);
            }, children: option.label }, option.value))) }));
}
