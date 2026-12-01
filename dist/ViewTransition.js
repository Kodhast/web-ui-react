import { flushSync } from 'react-dom';
/**
 * Changes view with web-ui's screen transition (android-ui's `AppTransitions`): the new view slides in a quarter of
 * the width and fades in, the old one slides away. `update` runs inside `flushSync`, so the new view is in the DOM
 * when the browser takes its picture. Without view transitions, or with reduced motion, `update` just runs.
 */
export function changeView(type, update) {
    const still = typeof document === 'undefined' ||
        typeof document.startViewTransition !== 'function' ||
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    if (still) {
        update();
        return;
    }
    document.startViewTransition({ update: () => flushSync(update), types: [type] });
}
