/** Physical output choice belongs to this browser, not a lesson or cloud account.
 * No device identifiers, permissions or learner data are stored here.
 */
const KEY = 'shadowing-output-mode';
export function readShadowHeadphones(): boolean {
 try { return typeof window !== 'undefined' && window.localStorage.getItem(KEY) === 'headphones'; }
 catch { return false; }
}
export function rememberShadowHeadphones(headphones: boolean): boolean {
 try { window.localStorage.setItem(KEY, headphones ? 'headphones' : 'speaker'); return true; }
 catch { return false; }
}
