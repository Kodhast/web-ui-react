import { useState } from 'react';
import { Avatar } from './Avatar.js';
import { ConfirmDialog } from './ConfirmDialog.js';
import { Menu, MenuItem, MenuSeparator } from './Menu.js';
import { Row } from './Row.js';

/** The signed-in account: what there is of name, e-mail and Google's profile picture. */
export interface AccountInfo {
	name?: string | null;
	email?: string | null;
	photoUrl?: string | null;
}

export interface AccountRowProps extends AccountInfo {
	/** Under the name when there is no e-mail; standard "Inloggad med Google", as android-ui. */
	provider?: string;
}

/**
 * android-ui's AccountRow: the avatar, the name and the e-mail in a `kh-row`. Without a name the e-mail is the
 * title, and without either "Inloggad med Google".
 */
export function AccountRow({
	name,
	email,
	photoUrl,
	provider = 'Inloggad med Google'
}: AccountRowProps) {
	const title = name || email || provider;
	const subtitle = email && email !== title ? email : provider !== title ? provider : undefined;
	return (
		<Row
			title={title}
			subtitle={subtitle}
			leading={<Avatar name={name || email} photoUrl={photoUrl} />}
		/>
	);
}

/** android-ui's icons for the menu (Lucide's lines), as web-ui's masks in the text's colour. */
const Icon = ({ name }: { name: 'settings' | 'gallery' | 'about' | 'sign-out' | 'sign-in' }) => (
	<span className={`kh-account-menu__icon kh-account-menu__icon--${name}`} aria-hidden="true" />
);

export interface AccountMenuProps {
	/** The signed-in account; `null` when nobody is signed in (no account row, Logga in instead of Logga ut). */
	account: AccountInfo | null;
	/** The app's name, in "Om <appName>" and in the question before signing out. */
	appName: string;
	/** Inställningar: the app's settings. A link with `settingsHref`, else `onOpenSettings`. */
	onOpenSettings?: () => void;
	settingsHref?: string;
	/** Om <appName>: the app's about page. A link with `aboutHref`, else `onOpenAbout`. */
	onOpenAbout?: () => void;
	aboutHref?: string;
	/** Called after "Logga ut?" is confirmed. */
	onSignOut: () => void;
	/** Logga in med Google when nobody is signed in; without it no sign-in item. */
	onSignIn?: () => void;
	/** A line under Logga in med Google, e.g. "För säkerhetskopia på Drive". */
	signInNote?: string;
	/**
	 * The avatar's dot, only when signed in: connected (`true`, green), not connected (`false`, a grey hollow
	 * ring) or not shown (`undefined`).
	 */
	online?: boolean;
	/** Komponentgalleri, after Inställningar – for the debug build only. A link with `galleryHref`, else `onOpenGallery`. */
	onOpenGallery?: () => void;
	galleryHref?: string;
	/** A newer version (e.g. from `useAppUpdate`): "Ny version X finns" under Om. */
	update?: string | null;
}

/**
 * android-ui's AccountMenuAvatar: the avatar and the menu under it, in the same fixed order in every Kodhäst app
 * (android-ui #102, variant B) – the account row, Inställningar, Komponentgalleri (debug), Om <appName> with
 * "Ny version X finns" under it, a line and Logga ut (which asks "Logga ut?" first) or Logga in med Google.
 * The items that open a view have the arrow, as in android-ui.
 */
export function AccountMenu({
	account,
	appName,
	onOpenSettings,
	settingsHref,
	onOpenAbout,
	aboutHref,
	onSignOut,
	onSignIn,
	signInNote,
	online,
	onOpenGallery,
	galleryHref,
	update
}: AccountMenuProps) {
	const [confirm, setConfirm] = useState(false);
	// The dot only for someone signed in; signed out the person without a dot (android-ui).
	const dot = account ? online : undefined;
	const connection = dot === undefined ? '' : dot ? ', ansluten' : ', utan anslutning';
	return (
		<>
			<Menu
				aria-label="Konto"
				trigger={
					<Avatar
						name={account?.name || account?.email}
						photoUrl={account?.photoUrl}
						online={dot}
						aria-label={`Konto och inställningar${connection}`}
					/>
				}
				header={
					account && (
						<>
							<AccountRow {...account} />
							<MenuSeparatorLine />
						</>
					)
				}
			>
				<MenuItem
					icon={<Icon name="settings" />}
					href={settingsHref}
					onAction={onOpenSettings}
					navigates
				>
					Inställningar
				</MenuItem>
				{(galleryHref !== undefined || onOpenGallery) && (
					<MenuItem
						icon={<Icon name="gallery" />}
						href={galleryHref}
						onAction={onOpenGallery}
						navigates
					>
						Komponentgalleri
					</MenuItem>
				)}
				<MenuItem
					icon={<Icon name="about" />}
					href={aboutHref}
					onAction={onOpenAbout}
					navigates
					textValue={`Om ${appName}`}
					supporting={update ? `Ny version ${update} finns` : undefined}
				>
					{`Om ${appName}`}
				</MenuItem>
				{(account || onSignIn) && <MenuSeparator />}
				{account ? (
					<MenuItem icon={<Icon name="sign-out" />} onAction={() => setConfirm(true)}>
						Logga ut
					</MenuItem>
				) : (
					onSignIn && (
						<MenuItem
							icon={<Icon name="sign-in" />}
							onAction={onSignIn}
							textValue="Logga in med Google"
							supporting={signInNote}
						>
							Logga in med Google
						</MenuItem>
					)
				)}
			</Menu>
			<ConfirmDialog
				isOpen={confirm}
				onOpenChange={setConfirm}
				title="Logga ut?"
				text={`Det du sparat i ${appName} finns kvar i ditt konto och kommer tillbaka när du loggar in igen.`}
				confirmLabel="Logga ut"
				onConfirm={onSignOut}
			/>
		</>
	);
}

/** The line under the account row, outside the menu's items. */
const MenuSeparatorLine = () => <hr className="kh-divider" />;
