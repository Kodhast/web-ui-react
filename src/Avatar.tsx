import { useState, type ButtonHTMLAttributes, type Ref } from 'react';
import { cx } from './cx.js';

export interface AvatarProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	'className' | 'style' | 'children' | 'onClick' | 'type' | 'name'
> {
	/** The account's name (or e-mail): its initials are shown, under the picture. Without it a person icon. */
	name?: string | null;
	/** The account's picture, e.g. Google's profile picture. One that does not load gives way to the initials. */
	photoUrl?: string | null;
	/**
	 * The dot, only for someone signed in: `true` the green dot (`kh-avatar--online`), `false` the grey hollow
	 * ring (`kh-avatar--offline`), `undefined` none. `aria-label` should say it too.
	 */
	online?: boolean;
	/** Makes the avatar a button. A button that opens a menu takes `popoverTarget` instead (see `Menu`). */
	onPress?: () => void;
	ref?: Ref<HTMLButtonElement>;
}

/** android-ui's initials: the first letter of the first and the last word, upper case. */
export function initials(name: string): string | null {
	const words = name
		.trim()
		.split(/\s+/)
		.filter((word) => /\p{L}/u.test(word));
	if (words.length === 0) return null;
	const ends = words.length > 1 ? [words[0], words.at(-1)] : [words[0]];
	return ends.map((word = '') => (word.match(/\p{L}/u)?.[0] ?? '').toUpperCase()).join('');
}

/** android-ui's person (Lucide's user, web-ui's mask), for an avatar without a name. */
const Person = () => (
	<span className="kh-account-menu__icon kh-account-menu__icon--person" aria-hidden="true" />
);

/**
 * web-ui's `.kh-avatar` (android-ui's AccountAvatar): the picture, else the initials, else a person, in a circle
 * of 36 in a touch target of 48. A button with `onPress` or `popoverTarget` (then `aria-label` is needed), otherwise
 * only a picture.
 */
export function Avatar({ name, photoUrl, online, onPress, ref, ...button }: AvatarProps) {
	// A picture that does not load is dropped, until there is a new address.
	const [failed, setFailed] = useState<string | null>(null);
	const letters = name ? initials(name) : null;
	const circle = (
		<span className="kh-avatar__circle">
			{letters ?? <Person />}
			{photoUrl && failed !== photoUrl && (
				<img
					src={photoUrl}
					alt=""
					referrerPolicy="no-referrer"
					onError={() => setFailed(photoUrl)}
				/>
			)}
		</span>
	);
	const className = cx(
		'kh-avatar',
		online === true && 'kh-avatar--online',
		online === false && 'kh-avatar--offline'
	);
	if (onPress === undefined && button.popoverTarget === undefined) {
		return (
			<span className={className} aria-hidden="true">
				{circle}
			</span>
		);
	}
	return (
		<button {...button} ref={ref} type="button" className={className} onClick={onPress}>
			{circle}
		</button>
	);
}
