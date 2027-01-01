import { jsx as _jsx } from "react/jsx-runtime";
import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx } from './cx.js';
/** This close to the screen's edge no swipe starts: the phone's back gesture is there. */
const SWIPE_EDGE = 24;
/** How far the finger moves before the swipe's direction is decided. */
const SWIPE_DECIDE = 10;
/** The share of the width a slow drag must go. */
const SWIPE_THRESHOLD = 1 / 3;
/** A fast drag (px per ms) is enough even when short, but never under SWIPE_FAST_MIN px. */
const SWIPE_FAST = 0.5;
const SWIPE_FAST_MIN = 40;
/** A finger that has rested this long (ms) before it lifts did not drag fast. */
const SWIPE_REST = 100;
/** The return's transition is 200 ms in kh.css; after this the state is cleared even if no transitionend came. */
const RETURN_FALLBACK = 300;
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
export function Swipe({ children, onSwipe, label = 'Radera', tone, icon, inFoldout = false, isDisabled = false }) {
    const [element, setElement] = useState(null);
    const [state, setState] = useState(null);
    const onSwipeRef = useRef(onSwipe);
    useLayoutEffect(() => {
        onSwipeRef.current = onSwipe;
    });
    useEffect(() => {
        if (!element || isDisabled)
            return;
        let drag = null;
        let fallback;
        // A row dragged aside is not pressed when the finger lifts: React Aria presses on pointerup and click.
        let swallowClick = false;
        const move = (offset) => {
            if (drag)
                drag.offset = offset;
            if (offset === 0)
                element.style.removeProperty('--kh-swipe-offset');
            else
                element.style.setProperty('--kh-swipe-offset', `${offset}px`);
            if (!element.getAttribute('style'))
                element.removeAttribute('style');
            // Past the threshold: released now, the row is swiped (the background shows it).
            element.toggleAttribute('data-armed', -offset >= element.offsetWidth * SWIPE_THRESHOLD);
        };
        const settle = () => {
            clearTimeout(fallback);
            swallowClick = false;
            setState((current) => (current === 'returning' ? null : current));
        };
        const onDown = (event) => {
            swallowClick = false;
            if (event.pointerType === 'mouse' || !event.isPrimary)
                return;
            // A row being dragged keeps its finger; an undecided touch whose pointerup went elsewhere is forgotten.
            if (drag?.direction === 'left')
                return;
            if (event.clientX < SWIPE_EDGE || event.clientX > window.innerWidth - SWIPE_EDGE)
                return;
            if (event.target.closest('input, textarea, select, [contenteditable]'))
                return;
            // A row in an open foldout is swiped by itself, not with the row around it.
            if (event.target.closest('kh-swipe') !== element)
                return;
            drag = {
                pointerId: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                direction: null,
                offset: 0,
                lastX: event.clientX,
                lastTime: event.timeStamp,
                speed: 0
            };
        };
        const onMove = (event) => {
            if (!drag || event.pointerId !== drag.pointerId)
                return;
            const dx = event.clientX - drag.x;
            const dy = event.clientY - drag.y;
            if (!drag.direction) {
                if (Math.hypot(dx, dy) < SWIPE_DECIDE)
                    return;
                // Vertical is scrolling, to the right is the page's; only to the left is the row's.
                drag.direction = Math.abs(dx) > Math.abs(dy) && dx < 0 ? 'left' : 'other';
                if (drag.direction === 'left') {
                    clearTimeout(fallback);
                    setState('dragging');
                    // The row keeps the pointer even when the finger leaves it.
                    if (element.hasPointerCapture?.(event.pointerId) === false) {
                        element.setPointerCapture?.(event.pointerId);
                    }
                    // The press under the finger is over, as when the browser takes a touch for scrolling: React Aria
                    // listens on the document. Without this it waits for a pointerup it never sees, and loses the next tap.
                    element.ownerDocument.dispatchEvent(new PointerEvent('pointercancel', {
                        pointerId: event.pointerId,
                        pointerType: event.pointerType
                    }));
                }
            }
            if (drag.direction !== 'left')
                return;
            const elapsed = event.timeStamp - drag.lastTime;
            if (elapsed > 0)
                drag.speed = (drag.lastX - event.clientX) / elapsed;
            drag.lastX = event.clientX;
            drag.lastTime = event.timeStamp;
            move(Math.min(0, dx));
        };
        const end = (event, cancelled) => {
            if (!drag || event.pointerId !== drag.pointerId)
                return;
            const { direction, offset, speed, lastTime } = drag;
            drag = null;
            if (direction !== 'left')
                return;
            // The row was dragged: the press under the finger is not a press.
            event.stopPropagation();
            swallowClick = true;
            const distance = -offset;
            const fast = speed >= SWIPE_FAST && event.timeStamp - lastTime < SWIPE_REST;
            const swiped = !cancelled &&
                (distance >= element.offsetWidth * SWIPE_THRESHOLD || (fast && distance >= SWIPE_FAST_MIN));
            setState('returning');
            move(0);
            fallback = setTimeout(settle, RETURN_FALLBACK);
            if (swiped)
                onSwipeRef.current();
        };
        const onUp = (event) => end(event, false);
        const onCancel = (event) => end(event, true);
        const onClick = (event) => {
            if (!swallowClick)
                return;
            swallowClick = false;
            event.stopPropagation();
            event.preventDefault();
        };
        const onReturned = (event) => {
            // The row's own glide (200 ms): the background's colour is done after 150.
            const target = event.target;
            if (target.parentElement === element && !target.matches('.kh-swipe__background'))
                settle();
        };
        element.addEventListener('pointerdown', onDown);
        element.addEventListener('pointermove', onMove);
        element.addEventListener('pointerup', onUp, true);
        element.addEventListener('pointercancel', onCancel, true);
        element.addEventListener('click', onClick, true);
        element.addEventListener('transitionend', onReturned);
        return () => {
            clearTimeout(fallback);
            element.removeEventListener('pointerdown', onDown);
            element.removeEventListener('pointermove', onMove);
            element.removeEventListener('pointerup', onUp, true);
            element.removeEventListener('pointercancel', onCancel, true);
            element.removeEventListener('click', onClick, true);
            element.removeEventListener('transitionend', onReturned);
            if (drag?.direction === 'left')
                move(0);
            drag = null;
            // Also on its way back: the listeners that would clear it are gone.
            setState(null);
        };
    }, [element, isDisabled]);
    return createElement('kh-swipe', {
        ref: setElement,
        className: cx(inFoldout && 'kh-swipe--in-foldout') || undefined,
        label,
        tone,
        icon,
        'data-state': state ?? undefined,
        // A page's own sideways swipe leaves a swipe to the left here alone (as with kh.js).
        'data-own-swipe': isDisabled ? undefined : 'left'
    }, _jsx("div", { className: "kh-swipe__background", "aria-hidden": "true", children: _jsx("span", { className: "kh-swipe__label", children: label }) }), children);
}
