import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Avatar } from './Avatar.js';
import { ConfirmDialog } from './ConfirmDialog.js';
import { Menu, MenuItem, MenuSeparator } from './Menu.js';
import { Row } from './Row.js';
/**
 * android-ui's AccountRow: the avatar, the name and the e-mail in a `kh-row`. Without a name the e-mail is the
 * title, and without either "Inloggad med Google".
 */
export function AccountRow({ name, email, photoUrl, provider = 'Inloggad med Google' }) {
    const title = name || email || provider;
    const subtitle = email && email !== title ? email : provider !== title ? provider : undefined;
    return (_jsx(Row, { title: title, subtitle: subtitle, leading: _jsx(Avatar, { name: name || email, photoUrl: photoUrl }) }));
}
/** android-ui's icons for the menu (Lucide's lines), as web-ui's masks in the text's colour. */
const Icon = ({ name }) => (_jsx("span", { className: `kh-account-menu__icon kh-account-menu__icon--${name}`, "aria-hidden": "true" }));
/**
 * android-ui's AccountMenuAvatar: the avatar and the menu under it, in the same fixed order in every Kodhäst app
 * (android-ui #102, variant B) – the account row, Inställningar, Komponentgalleri (debug), Om <appName> with
 * "Ny version X finns" under it, a line and Logga ut (which asks "Logga ut?" first) or Logga in med Google.
 * The items that open a view have the arrow, as in android-ui.
 */
export function AccountMenu({ account, appName, onOpenSettings, settingsHref, onOpenAbout, aboutHref, onSignOut, onSignIn, signInNote, online, onOpenGallery, galleryHref, update }) {
    const [confirm, setConfirm] = useState(false);
    // The dot only for someone signed in; signed out the person without a dot (android-ui).
    const dot = account ? online : undefined;
    const connection = dot === undefined ? '' : dot ? ', ansluten' : ', utan anslutning';
    return (_jsxs(_Fragment, { children: [_jsxs(Menu, { "aria-label": "Konto", trigger: _jsx(Avatar, { name: account?.name || account?.email, photoUrl: account?.photoUrl, online: dot, "aria-label": `Konto och inställningar${connection}` }), header: account && (_jsxs(_Fragment, { children: [_jsx(AccountRow, { ...account }), _jsx(MenuSeparatorLine, {})] })), children: [_jsx(MenuItem, { icon: _jsx(Icon, { name: "settings" }), href: settingsHref, onAction: onOpenSettings, navigates: true, children: "Inst\u00E4llningar" }), (galleryHref !== undefined || onOpenGallery) && (_jsx(MenuItem, { icon: _jsx(Icon, { name: "gallery" }), href: galleryHref, onAction: onOpenGallery, navigates: true, children: "Komponentgalleri" })), _jsx(MenuItem, { icon: _jsx(Icon, { name: "about" }), href: aboutHref, onAction: onOpenAbout, navigates: true, textValue: `Om ${appName}`, supporting: update ? `Ny version ${update} finns` : undefined, children: `Om ${appName}` }), (account || onSignIn) && _jsx(MenuSeparator, {}), account ? (_jsx(MenuItem, { icon: _jsx(Icon, { name: "sign-out" }), onAction: () => setConfirm(true), children: "Logga ut" })) : (onSignIn && (_jsx(MenuItem, { icon: _jsx(Icon, { name: "sign-in" }), onAction: onSignIn, textValue: "Logga in med Google", supporting: signInNote, children: "Logga in med Google" })))] }), _jsx(ConfirmDialog, { isOpen: confirm, onOpenChange: setConfirm, title: "Logga ut?", text: `Det du sparat i ${appName} finns kvar i ditt konto och kommer tillbaka när du loggar in igen.`, confirmLabel: "Logga ut", onConfirm: onSignOut })] }));
}
/** The line under the account row, outside the menu's items. */
const MenuSeparatorLine = () => _jsx("hr", { className: "kh-divider" });
