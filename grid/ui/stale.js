// A live feed that fails after it has loaded keeps its last reading on screen. These helpers make sure the
// panel says so: a banner with the time the failure began, and a wrapper the panel uses to dim the stale values.
// Pure functions with no DOM, so the tests can run them under plain Node.

/** HH:MMZ (UTC) for a millisecond timestamp, matching the ticker's time format. */
export function hhmmZ(t) {
  const d = new Date(t);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(11, 16) + 'Z' : '—';
}

/**
 * The next state of a polled feed after a failed poll. The last good `data` (and any history) is kept, the error
 * is recorded, and `errorSince` is the first failure of an unbroken run: a second failure does not move it, and a
 * successful poll replaces the whole state, which clears it.
 */
export function failedState(prev, error, now = Date.now()) {
  const p = prev || {};
  return { ...p, error: String((error && error.message) || error), errorSince: p.error && Number.isFinite(p.errorSince) ? p.errorSince : now };
}

/** True when the feed has a reading on screen that is no longer being refreshed. */
export const isStale = (state) => !!(state && state.data && state.error);

/** The banner HTML, or '' when the reading is current (or there is no reading to be stale). */
export function staleBanner(state, esc = (s) => String(s)) {
  if (!isStale(state)) return '';
  return `<p class="note err stale-banner" role="status">Last reading — feed unavailable since ${hhmmZ(state.errorSince)}<span class="stale-why"> · ${esc(state.error)}</span></p>`;
}

/** Opening tag of the wrapper that dims a stale panel's values (the caller closes it with </div>). */
export const staleWrapOpen = (state) => `<div class="feed-wrap${isStale(state) ? ' feed-stale' : ''}">`;
