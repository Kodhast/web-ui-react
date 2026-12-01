/** web-ui's screen transitions: forward into a sub view (Inställningar, Om), back out of it. */
export type ViewTransitionType = 'kh-forward' | 'kh-back';
/**
 * Changes view with web-ui's screen transition (android-ui's `AppTransitions`): the new view slides in a quarter of
 * the width and fades in, the old one slides away. `update` runs inside `flushSync`, so the new view is in the DOM
 * when the browser takes its picture. Without view transitions, or with reduced motion, `update` just runs.
 */
export declare function changeView(type: ViewTransitionType, update: () => void): void;
