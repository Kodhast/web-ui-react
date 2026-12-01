/** "1.10.0" > "1.9.2": the numbers are compared one at a time; what is not a number counts as 0. */
export declare function isNewer(candidate: string, current: string): boolean;
/** At most one question an hour (android-ui's rememberAppUpdate), the same as web-ui's kh-account-menu. */
export declare const UPDATE_INTERVAL: number;
/** For the tests: forget what has been asked. */
export declare function resetAppUpdate(): void;
export interface AppUpdateOptions {
    /** The app's `version.json`, which answers `{ "version": "1.17.0" }`. */
    url: string;
    /** The version that runs. */
    version: string;
}
/**
 * android-ui's UpdateChecker and rememberAppUpdate for the web, as web-ui's kh-account-menu: asks `url` when the
 * page shows and when it comes back to the front, at most once an hour (`cache: no-store`), and answers the
 * newer version or `null`. An error gives `null`. Feeds `AccountMenu`'s `update`, `Header`'s `update` and the
 * app's snackbar "Ny version X finns · Ladda om".
 */
export declare function useAppUpdate({ url, version }: AppUpdateOptions): string | null;
