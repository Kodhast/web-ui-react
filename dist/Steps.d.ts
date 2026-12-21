export interface StepsProps {
    /** The steps' names, in order; the number is added by the component ("1 Stäm av"). */
    steps: readonly string[];
    /** Index of the active step (0-based); steps before it are done. `steps.length` or more: all done. */
    current: number;
    /** The app's tone class for a done step (e.g. `ton-gron`). */
    doneTone?: string;
    /** Accessible name of the list. */
    'aria-label'?: string;
}
/** web-ui's `.kh-steps`: a row of steps in a guide. Not clickable; the app owns the navigation. */
export declare function Steps({ steps, current, doneTone, 'aria-label': ariaLabel }: StepsProps): import("react").JSX.Element;
