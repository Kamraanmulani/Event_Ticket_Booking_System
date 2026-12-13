/**
 * For when the control that had focus is about to disappear: without this the keyboard
 * would be left nowhere. The page's main content is the nearest thing that stays.
 */
export function focusMainContent() {
  document.getElementById('main')?.focus({ preventScroll: true });
}
