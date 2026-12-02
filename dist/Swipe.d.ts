import { type ReactNode } from 'react';
export interface SwipeProps {
    /** The row: a `Row`, or an app's `kh-foldout`. It gets the card's surface and follows the finger. */
    children: ReactNode;
    /**
     * After a swipe to the left past a third of the width, or a fast one. The row glides back; with "Radera" the
     * app asks in a `ConfirmDialog` before anything is deleted (android-ui's SwipeToDelete).
     */
    onSwipe: () => void;
    /** The word behind the row: Radera (for good, with the question), Arkivera or Dölj (with Ångra). Never "Ta bort". */
    label?: string;
    /** `hide`: the primary container behind the row and the archive icon (android-ui's SwipeToHide). */
    tone?: 'hide';
    /** The icon before the word, when it is not the tone's: `delete`, `archive` or `hide` (a struck-out eye). */
    icon?: 'delete' | 'archive' | 'hide';
    /** A row in an open `kh-foldout` (`kh-swipe--in-foldout`): indented, flat on the tinted surface. */
    inFoldout?: boolean;
    /** No swipe, e.g. while the row is being saved; the row stays as it is. */
    isDisabled?: boolean;
}
/**
 * web-ui's `<kh-swipe>` (android-ui's SwipeToDelete and SwipeToHide) with the behaviour in React instead of kh.js
 * (decision 0001): a swipe to the left with a finger or pen pulls the row aside and shows the word on the error
 * colour behind it. Not with the mouse: the row must always also have its delete in sight (in its sheet, or as
 * `kh-btn--destructive-text` last in the foldout). A swipe to the right is never taken: it goes on to the page.
 *
 * The row's offset is the custom property `--kh-swipe-offset` on the element while it is dragged, as in kh.js;
 * it is behaviour, not appearance, and is removed when the row is back. An app that also loads kh.js must not
 * use this component: kh.js would define `kh-swipe` and drag the row a second time.
 */
export declare function Swipe({ children, onSwipe, label, tone, icon, inFoldout, isDisabled }: SwipeProps): import("react").ReactElement<{
    ref: import("react").Dispatch<import("react").SetStateAction<HTMLElement | null>>;
    className: string | undefined;
    label: string;
    tone: "hide" | undefined;
    icon: "hide" | "delete" | "archive" | undefined;
    'data-state': "dragging" | "returning" | undefined;
    'data-own-swipe': string | undefined;
}, string | import("react").JSXElementConstructor<any>>;
