// Which layout to show. The address decides: #v1 or #v1-pool opens plan 1; no prefix opens the newest plan.
const PLANS = { v1: () => import('./v1/index.js') };
export const ALL = Object.keys(PLANS), QUERY = new URLSearchParams(location.search);
const asked = QUERY.get('plan') || location.hash.slice(1).split('-')[0];
export const ID = ALL.includes(asked) ? asked : ALL.at(-1);
export const viewId = () => location.hash.slice(1).replace(/^v\d+-?/, '');
export const { buildVilla, ROOMS, furnish, plant, VIEWS, BOX, INSIDE, GO, SHORT, EXTRA, NAME, SUB } = await PLANS[ID]();
