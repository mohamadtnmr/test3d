// Which layout to show. The address decides: #v1 or #v1-pool opens plan 1; no prefix opens the newest plan.
const PLANS = { v1: () => import('./v1/index.js'), v2: () => import('./v2/index.js') };
export const ALL = Object.keys(PLANS), QUERY = new URLSearchParams(location.search);
const saved = () => { try { return sessionStorage.getItem('plan'); } catch { return null; } }; // survives the reload where a host page drops the #
export const ID = [location.hash.slice(1).split('-')[0], QUERY.get('plan'), saved()].find(p => ALL.includes(p)) || ALL.at(-1);
export function switchPlan(p) { try { sessionStorage.setItem('plan', p); } catch { } if (location.hash === '#' + p) location.reload(); else location.hash = p; } // main.js reloads on hashchange
export const viewId = () => location.hash.slice(1).replace(/^v\d+-?/, '');
export const { buildVilla, ROOMS, furnish, plant, VIEWS, BOX, INSIDE, GO, SHORT, EXTRA, NAME, SUB } = await PLANS[ID]();
