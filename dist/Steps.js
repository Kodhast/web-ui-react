import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { cx } from './cx.js';
/** web-ui's `.kh-steps`: a row of steps in a guide. Not clickable; the app owns the navigation. */
export function Steps({ steps, current, doneTone, 'aria-label': ariaLabel }) {
    return (_jsx("ol", { className: "kh-steps", "aria-label": ariaLabel, children: steps.map((name, index) => {
            const done = index < current;
            return (_jsxs("li", { className: cx('kh-steps__step', done && 'kh-steps__step--done', done && doneTone), "aria-current": index === current ? 'step' : undefined, children: [index + 1, " ", name] }, index));
        }) }));
}
