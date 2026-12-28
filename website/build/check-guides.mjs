#!/usr/bin/env node
/* Check the Garden Grove guide pages against the built static HTML.

   Prices and availability come from rendered menu.html cards, not from
   menu-2026-august.js. site-settings.js overrides prices, renames items,
   hides cups and taiyaki, and marks coming-soon bowls. Menu JSON-LD also
   appends " Bingsu" and drops coming-soon rows, so it is not the price list.

   The live menu stamps #1 Bestseller on Mango, Lychee Heaven, and
   Mango & Strawberry. Guide pages may not repeat best, award, or rating claims.

   Milk snow vs regular shaved ice, from the live home page only:
   supported — bingsu/bingsoo is Korean shaved ice; Sweet Snow uses only
   milk (100% milk base), shaved on a Korean snowflake machine; soft, creamy,
   "never watery"; fresh-cut fruit; house-made syrups; full bowls serve 2–4.
   Not on the site — regular shaved ice is plain ice, frozen water, ice-based,
   or "shaved into small pieces." Those contrasts fail this check.

   Run from anywhere: node website/build/check-guides.mjs
   Self-test the matchers: node website/build/check-guides.mjs --self-test
   No dependencies. Exit 1 when a check fails. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.sweetsnow.org';
const OWNER = '[CONFIRM WITH OWNER: exact parking, seating, holiday hours, and pickup steps]';
const ORDER = 'https://cash.app/$sweetsnowus';
const DASH = 'https://www.doordash.com/store/sweet-snow-garden-grove-52186263/122031760/';
const GUIDES = [
  'korean-shaved-ice',
  'late-night-dessert-garden-grove',
  'bingsu-flavors-prices',
  'bingsu-orange-county',
  'dessert-garden-grove',
  'croffles-garden-grove'
];
const SEVEN = ['visit', ...GUIDES];
const KEEP = ['index', 'menu', 'visit', 'our-story', 'privacy'];
const BOWL = new Set(['classic', 'special', 'half']);
const CATEGORY = {
  'menu-classic': 'classic', 'menu-special': 'special', 'menu-half-half': 'half',
  'single-cups': 'cup', croffles: 'croffle', mochi: 'mochi', waffles: 'waffle', drinks: 'drink'
};
const ABSENT = [
  'Viet Coffee', 'Viet Toffee', 'Strawberry Cheesecake', 'Strawnana', 'Matcha Banana',
  'Hojicha', 'taiyaki', 'Dubai Strawberry Croffle', 'Milk & Honeycomb', 'Lychee & Strawberry',
  'Strawberry Cream Puff', 'Matcha Red Bean Crunch', 'Full Size Belgian', 'Belgian waffle',
  'sweet potato', 'honeycomb'
];
const BANNED = [
  [/\bcater(?:ing|s)\b/i, 'catering'],
  [/\bbest\b|#1|bestseller/i, 'best claim'],
  [/\b(award|michelin)\b/i, 'award claim'],
  [/\b(parking|seating)\b|\bseats\b/i, 'parking or seating'],
  [/\b(gluten[-\s]?free|vegan|dairy[-\s]?free|nut[-\s]?free|allergen|halal|kosher)\b/i, 'dietary or allergen claim'],
  [/\b(christmas|thanksgiving|holiday hours)\b/i, 'holiday hours'],
  [/\b\d+(?:\.\d+)?\s*(?:miles?|blocks?)\b/i, 'distance'],
  [/\b\d+\s*-?\s*minutes?\s+(?:away|drive)\b/i, 'travel time'],
  [/\borganic\b/i, 'organic claim'],
  [/\b(?:unlike other|better than|other shops)\b/i, 'competitor claim'],
  [/aggregaterating|star rating|\d(?:\.\d)?\s*stars?\b/i, 'rating'],
  [/korea\.net|koreana\.or\.kr/i, 'third-party history link'],
  [/from\s*\$8\.99/i, 'waffle price line'],
  [/frozen water|plain ice|ice-based|water-based|water ice|varies by shop|depends on the ice|shaved into small pieces/i, 'unsupported shaved-ice contrast'],
  [/CONFIRM WITH OWNER|\[CONFIRM|TODO|TBD|PLACEHOLDER|lorem ipsum/i, 'placeholder']
];

const decode = value => String(value ?? '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
const norm = value => decode(value).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
  .replace(/\s+/g, ' ').trim().toLowerCase();
const visible = html => {
  const extras = [...String(html).matchAll(/\b(?:alt|aria-label)\s*=\s*("([^"]*)"|'([^']*)')/gi)]
    .map(m => ` ${m[2] ?? m[3]}`);
  return decode(String(html)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    + extras.join(' ')).replace(/\s+/g, ' ').trim();
};
const attr = (tag, name) => {
  const m = String(tag).match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[2] ?? m[3]) : '';
};
const cents = value => {
  const m = String(value).replace(/,/g, '').match(/(\d+)(?:\.(\d{1,2}))?/);
  return m ? Number(m[1]) * 100 + Number((m[2] || '').padEnd(2, '0')) : null;
};
const sentences = text => {
  const masked = text.replace(/\$\d+(?:\.\d{1,2})?/g, 'PRICE').replace(/\b\d{1,2}:\d{2}\b/g, 'TIME')
    .replace(/\b(?:a|p)\.m\./gi, 'ampm').replace(/\b(?:st|dr|blvd|ca|u\.s)\./gi, m => m.replace(/\./g, ''));
  return masked.split(/[.!?]+/).map(s => s.trim()).filter(s => /[a-z0-9]/i.test(s)).length;
};
const mainOf = html => (String(html).match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || [])[1] || '';
const footerOf = html => (String(html).match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i) || [])[0] || '';
const comments = html => [...String(html).matchAll(/<!--([\s\S]*?)-->/g)].map(m => m[1]);
const jsonBlocks = html => [...String(html).matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
  .map(m => {
    try { return JSON.parse(m[1]); }
    catch (error) { return { __error: error.message }; }
  });
const walk = (node, fn) => {
  if (Array.isArray(node)) node.forEach(child => walk(child, fn));
  else if (node && typeof node === 'object') {
    fn(node);
    Object.values(node).forEach(child => walk(child, fn));
  }
};
const typesOf = node => [].concat(node?.['@type'] || []);
const findType = (blocks, type) => {
  const found = [];
  for (const block of blocks) walk(block, node => { if (typesOf(node).includes(type)) found.push(node); });
  return found;
};
const hrefs = html => [...String(html).matchAll(/<a\b[^>]*\bhref\s*=\s*("([^"]*)"|'([^']*)')/gi)]
  .map(m => decode(m[2] ?? m[3]));
const routeOf = href => {
  try {
    const url = new URL(href, SITE);
    if (!/^(www\.)?sweetsnow\.org$/.test(url.hostname)) return '';
    const pathname = url.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    return pathname + url.hash;
  } catch { return ''; }
};
const hasRoute = (html, route) => hrefs(html).some(href => routeOf(href) === route);
const leadOf = main => {
  const h1 = main.search(/<h1\b/i);
  if (h1 < 0) return '';
  const rest = main.slice(h1).replace(/^[\s\S]*?<\/h1>/i, '');
  const p = rest.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
  return p ? visible(p[1]) : '';
};
const tables = html => [...String(html).matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map(table =>
  [...table[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(row => {
    const cells = [...row[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(cell => visible(cell[1]));
    return { cells, text: cells.join(' | ') };
  }));
const variants = item => {
  const names = new Set([item.name]);
  if (item.name.includes('&')) names.add(item.name.replace(/&/g, 'and'));
  if (item.name.includes(' and ')) names.add(item.name.replace(/ and /gi, ' & '));
  if (BOWL.has(item.category) && !/bingsu$/i.test(item.name)) {
    for (const name of [...names]) names.add(`${name} Bingsu`);
  }
  return [...names];
};
const phraseAt = (hay, needle, names) => {
  const h = norm(hay);
  const n = norm(needle);
  const at = [];
  let i = 0;
  while ((i = h.indexOf(n, i)) !== -1) {
    const edge = (i === 0 || !/[a-z0-9]/.test(h[i - 1])) && (i + n.length >= h.length || !/[a-z0-9]/.test(h[i + n.length]));
    if (edge) {
      const covered = names.some(name => {
        const longer = norm(name);
        return longer.length > n.length && longer.startsWith(n) && h.startsWith(longer, i);
      });
      if (!covered) at.push(i);
    }
    i += Math.max(1, n.length);
  }
  return at.length > 0;
};
const rowHasPrice = (row, price) => {
  const wanted = cents(price);
  if (wanted === 0 && /\bFree\b/i.test(row)) return true;
  return wanted !== null && [...row.matchAll(/\$(\d+(?:\.\d{1,2})?)/g)].some(m => cents(m[1]) === wanted);
};
const metaText = html => {
  const title = visible((String(html).match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const descriptions = [...String(html).matchAll(/<meta\b[^>]*>/gi)]
    .filter(tag => /description/i.test(attr(tag[0], 'name') + attr(tag[0], 'property')))
    .map(tag => attr(tag[0], 'content'));
  return [title, ...descriptions].join(' ');
};
const canonical = html => {
  for (const tag of String(html).matchAll(/<link\b[^>]*>/gi)) {
    if (norm(attr(tag[0], 'rel')) === 'canonical') return attr(tag[0], 'href');
  }
  return '';
};
const dayName = value => String(value).split('/').pop().toLowerCase();

export function parseMenu(html) {
  const main = mainOf(html) || html;
  const markers = [...main.matchAll(/<section\b[^>]*\bid=["']([^"']+)["'][^>]*>/gi)]
    .map(m => ({ id: m[1], index: m.index }));
  const items = [];
  for (const article of main.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/gi)) {
    const name = attr(article[1], 'data-name') || visible((article[2].match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i) || [])[1] || '');
    const price = attr(article[1], 'data-price') || (article[2].match(/\$\d+(?:\.\d{2})?/) || [])[0] || '';
    const soon = /\bis-soon\b/.test(article[1]) || /coming soon/i.test(article[2]);
    const section = [...markers].reverse().find(mark => mark.index < article.index)?.id || '';
    if (name) items.push({ name, price, soon, category: CATEGORY[section] || 'other' });
  }
  for (const id of ['waffles', 'drinks']) {
    const start = markers.find(mark => mark.id === id);
    if (!start) continue;
    const next = markers.find(mark => mark.index > start.index);
    const slice = main.slice(start.index, next ? next.index : main.length);
    for (const heading of slice.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)) {
      const before = slice.slice(Math.max(0, heading.index - 140), heading.index);
      if (!/coming soon|available now/i.test(before)) continue;
      const name = visible(heading[1]);
      if (!name || items.some(item => norm(item.name) === norm(name))) continue;
      const around = slice.slice(heading.index, heading.index + 240);
      items.push({
        name, price: (around.match(/\$\d+(?:\.\d{2})?/) || [])[0] || '',
        soon: /coming soon/i.test(before), category: CATEGORY[id]
      });
    }
  }
  const toppingSection = (main.match(/id=["']toppings["'][\s\S]*?<\/section>/i) || [])[0] || '';
  const toppings = [...toppingSection.matchAll(/<span>([\s\S]*?)<\/span>\s*<small>([\s\S]*?)<\/small>/gi)].map(m => ({
    name: visible(m[1]),
    price: /free/i.test(visible(m[2])) ? '$0' : ((visible(m[2]).match(/\$\d+(?:\.\d{1,2})?/) || [])[0] || '')
  })).filter(item => item.name && item.price);
  const extra = main.match(/<aside\b[^>]*data-bowl-extra="Plain Croffle"[^>]*>([\s\S]*?)<\/aside>/i);
  const extraPrice = extra?.[1].match(/\+(\$\d+\.\d\d)/)?.[1];
  if (extraPrice) toppings.push({ name: 'Plain Croffle', price: extraPrice });
  const fruits = [...main.matchAll(/data-fruit="([^"]+)" data-extra="(\d+)"/g)].map(m => [m[1], Number(m[2])]);
  return { items, toppings, fruits };
}

function catalogFacts(menu) {
  const live = menu.items.filter(item => !item.soon);
  const names = [...live.map(item => item.name), ...menu.toppings.map(item => item.name)];
  const forbidden = [...menu.items.filter(item => item.soon).map(item => item.name), ...ABSENT];
  const prices = new Set([...live.map(item => cents(item.price)), ...menu.toppings.map(item => cents(item.price))].filter(v => v !== null));
  const half = live.find(i => i.category === 'half');
  if (half && menu.fruits?.length === 4) {
    for (const [, premium] of menu.fruits) {
      if (!premium) continue;
      prices.add(premium);
      prices.add(cents(half.price) + premium);
      prices.add(cents(half.price) + 2 * premium);
    }
  }
  return { live, names, forbidden, prices };
}

function hitsForbidden(text, facts) {
  const hits = [];
  for (const phrase of facts.forbidden) {
    if (phraseAt(text, phrase, facts.names)) hits.push(phrase);
    if (phrase.includes('&') && phraseAt(text, phrase.replace(/&/g, 'and'), facts.names)) hits.push(phrase);
  }
  for (const [pattern, label] of BANNED) if (pattern.test(text)) hits.push(label);
  for (const amount of text.matchAll(/\$(\d+(?:\.\d{1,2})?)/g)) {
    const value = cents(amount[1]);
    if (value !== null && !facts.prices.has(value)) hits.push(`$${amount[1]}`);
  }
  return [...new Set(hits)];
}

function questions(main) {
  const out = [];
  const parts = main.split(/<h3\b[^>]*>/i).slice(1);
  for (const part of parts) {
    const match = part.match(/^([\s\S]*?)<\/h3>([\s\S]*?)(?=<h[23]\b|$)/i);
    if (!match) continue;
    const q = visible(match[1]);
    const a = visible(match[2]);
    if (q.includes('?')) out.push({ q, a });
  }
  return out;
}

function checkShop(blocks, where, errors) {
  const shops = findType(blocks, 'IceCreamShop');
  if (!shops.length) return errors.push(`${where}: missing IceCreamShop JSON-LD`);
  for (const shop of shops) {
    const address = shop.address || {};
    const geo = shop.geo || {};
    if (shop['@id'] !== `${SITE}/#business`) errors.push(`${where}: IceCreamShop @id drifted`);
    if (shop.name !== 'Sweet Snow') errors.push(`${where}: business name drifted`);
    if (address.streetAddress !== '9772 Garden Grove Blvd' || address.addressLocality !== 'Garden Grove'
      || address.addressRegion !== 'CA' || address.postalCode !== '92844') errors.push(`${where}: address drifted`);
    if (Number(geo.latitude) !== 33.7729 || Number(geo.longitude) !== -117.9619) errors.push(`${where}: geo drifted`);
    const hours = shop.openingHoursSpecification || [];
    const week = hours.find(spec => ['monday', 'tuesday', 'wednesday', 'thursday'].every(day => [].concat(spec.dayOfWeek || []).map(dayName).includes(day)));
    const weekend = hours.find(spec => ['friday', 'saturday', 'sunday'].every(day => [].concat(spec.dayOfWeek || []).map(dayName).includes(day)));
    if (!week || !String(week.opens).startsWith('17:00') || !String(week.closes).startsWith('22:00')) errors.push(`${where}: weekday hours drifted`);
    if (!weekend || !String(weekend.opens).startsWith('13:00') || !String(weekend.closes).startsWith('22:00')) errors.push(`${where}: weekend hours drifted`);
  }
}

function checkCrumbs(blocks, route, where, errors) {
  const lists = findType(blocks, 'BreadcrumbList');
  const page = `${SITE}${route}`;
  const ok = lists.some(list => {
    const items = [].concat(list.itemListElement || []).slice().sort((a, b) => a.position - b.position);
    const home = items[0]?.item;
    const last = items.at(-1)?.item;
    const homeUrl = typeof home === 'string' ? home : home?.['@id'] || home?.url || '';
    const lastUrl = typeof last === 'string' ? last : last?.['@id'] || last?.url || '';
    return items[0]?.name === 'Sweet Snow' && homeUrl.replace(/\/$/, '') === SITE && lastUrl === page;
  });
  if (!ok) errors.push(`${where}: BreadcrumbList should end at ${page}`);
}

function checkFaq(main, blocks, where, errors) {
  const shown = questions(main);
  if (shown.length < 2) errors.push(`${where}: need at least two visible h3 FAQs`);
  for (const item of shown) {
    const count = sentences(item.a);
    if (count < 1 || count > 3) errors.push(`${where}: FAQ “${item.q}” should be 1–3 sentences (found ${count})`);
  }
  const entities = findType(blocks, 'FAQPage').flatMap(page => [].concat(page.mainEntity || []));
  const json = new Map(entities.map(entity => [norm(entity.name), norm(entity.acceptedAnswer?.text || '')]));
  for (const item of shown) {
    const answer = json.get(norm(item.q));
    if (answer === undefined) errors.push(`${where}: FAQ JSON-LD missing “${item.q}”`);
    else if (answer !== norm(item.a)) errors.push(`${where}: FAQ JSON-LD answer differs for “${item.q}”`);
  }
  for (const entity of entities) {
    if (!shown.some(item => norm(item.q) === norm(entity.name))) errors.push(`${where}: FAQ JSON-LD has an extra question “${entity.name}”`);
  }
}

function checkPrices(main, menu, where, errors) {
  const wanted = menu.items.filter(item => ['classic', 'special', 'half', 'cup'].includes(item.category) && !item.soon);
  const names = wanted.map(item => item.name);
  // A flavor and a topping can share a name. Check prices in their own tables.
  const allTables = tables(main);
  const addOns = allTables.find(table => table[0]?.cells[0] === 'Add-on');
  if (!addOns?.length) errors.push(`${where}: missing add-on price table`);
  const rows = allTables.filter(table => table[0]?.cells[0] === 'Flavor').flat();
  for (const item of wanted) {
    const ok = rows.some(row => variants(item).some(name => phraseAt(row.text, name, names)) && rowHasPrice(row.text, item.price));
    if (!ok) errors.push(`${where}: table is missing ${item.name} at ${item.price}`);
  }
  const text = visible(main);
  if (!/\bbasic\b/i.test(text) || !/\bspecial\b/i.test(text) || !/half/i.test(text) || !/\bcup\b/i.test(text)) {
    errors.push(`${where}: price guide should cover Basic, Special, Half & Half, and Cup`);
  }
  if (!/(?:2|two)\s*(?:-|to|and)\s*(?:4|four)/.test(norm(text)) || !/(?:1|one)\s*(?:-|to|or)\s*(?:2|two)/.test(norm(text))) {
    errors.push(`${where}: servings should say bowls 2–4 and cups 1–2`);
  }
  if (!hasRoute(main, '/menu#toppings')) errors.push(`${where}: missing link to /menu#toppings`);
  if (!addOns?.some(row => row.cells[0] === 'Plain Croffle' && row.cells[1] === 'Full-size bowls')) errors.push(where + ' missing Plain Croffle for full-size bowls');
  for (const row of addOns || []) {
    const listed = row.cells[0]?.split(/,| and /).map(part => part.trim()) || [];
    for (const part of listed) {
      const topping = menu.toppings.find(item => norm(item.name) === norm(part));
      if (topping && !rowHasPrice(row.text, topping.price)) errors.push(`${where}: ${part} should be ${topping.price}`);
    }
  }
}

function checkCroffles(main, menu, where, errors) {
  const croffles = menu.items.filter(item => item.category === 'croffle' && !item.soon);
  const rows = tables(main).flat();
  const extra = menu.toppings.find(item => item.name === 'Plain Croffle');
  if (!extra || !rows.some(row => row.cells[0] === extra.name && /any bingsu bowl/i.test(row.text) && rowHasPrice(row.text, extra.price))) errors.push(where + ' missing Plain Croffle bowl add-on or price');
  for (const item of croffles) {
    const ok = rows.some(row => phraseAt(row.text, item.name, croffles.map(entry => entry.name)) && rowHasPrice(row.text, item.price));
    if (!ok) errors.push(`${where}: table is missing ${item.name} at ${item.price}`);
  }
  const text = visible(main);
  if (!/croissant/i.test(text) || !/waffle/i.test(text)) errors.push(`${where}: define a croffle as croissant dough cooked in a waffle maker`);
  if (!/cup bingsu|iced coffee|hand-dripped/i.test(text)) errors.push(`${where}: suggest cup bingsu or iced coffee`);
}

function checkLead(route, lead, errors) {
  const count = sentences(lead);
  if (count < 1 || count > 2) errors.push(`${route}: first paragraph under the h1 should be 1–2 sentences (found ${count})`);
  const rules = [
    [/garden grove|9772/i, 'where'],
    [/10\s*p\.?m\.?|until 10/i, 'hours']
  ];
  if (route === 'visit') rules.push([/sweet snow/i, 'what'], [/qt|food court/i, 'food court']);
  if (route === 'korean-shaved-ice') rules.push([/milk/i, 'milk snow'], [/bingsu|bingsoo|shaved ice/i, 'shaved ice']);
  if (route === 'late-night-dessert-garden-grove') rules.push([/bingsu|dessert/i, 'dessert'], [/bowl|cup/i, 'bowl or cup']);
  if (route === 'bingsu-flavors-prices') rules.push([/basic|cup|bowl/i, 'sizes']);
  if (route === 'bingsu-orange-county') rules.push([/orange county/i, 'Orange County'], [/milk/i, 'milk snow']);
  if (route === 'dessert-garden-grove') rules.push([/bingsu/i, 'bingsu'], [/croffle/i, 'croffles'], [/mochi/i, 'mochi']);
  if (route === 'croffles-garden-grove') rules.push([/croffle/i, 'croffle']);
  for (const [pattern, label] of rules) if (!pattern.test(lead)) errors.push(`${route}: opening answer is missing ${label}`);
}

export function checkPage(route, html, menu) {
  const errors = [];
  const where = `/${route === 'index' ? '' : route}`;
  const main = mainOf(html);
  const facts = catalogFacts(menu);
  if (!main) errors.push(`${where}: missing <main>`);
  if ((main.match(/<h1\b/gi) || []).length !== 1) errors.push(`${where}: expected one h1`);
  const blocks = jsonBlocks(html);
  if (blocks.some(block => block.__error)) errors.push(`${where}: JSON-LD did not parse`);
  checkShop(blocks, where, errors);
  checkCrumbs(blocks, where === '/' ? '' : where, where, errors);
  checkFaq(main, blocks, where, errors);
  const expected = `${SITE}${where === '/' ? '/' : where}`;
  if (canonical(html) !== expected) errors.push(`${where}: canonical should be ${expected}`);
  if (/noindex/i.test(html.slice(0, html.search(/<body\b/i)))) errors.push(`${where}: page is noindex`);
  checkLead(route, leadOf(main), errors);
  // Guests can find prices in the tables without seeing them repeated in the copy.
  if (/\$\d/.test(visible(main.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, '')))) {
    errors.push(where + ': keep prices in the tables only');
  }
  if (!tables(main).length) errors.push(`${where}: missing a real HTML table`);
  const surface = `${visible(main)} ${metaText(html)} ${JSON.stringify(blocks)}`;
  for (const hit of hitsForbidden(surface, facts)) errors.push(`${where}: forbidden ${hit}`);
  const footer = footerOf(html);
  if (!/guides/i.test(visible(footer)) || GUIDES.some(slug => !hasRoute(footer, `/${slug}`))) errors.push(`${where}: footer Guides should link all six guides`);
  if (!hasRoute(footer, '/privacy')) errors.push(`${where}: footer dropped Privacy`);
  const header = (html.match(/<header\b[\s\S]*?<\/header>/i) || [])[0] || '';
  for (const link of ['/', '/menu', '/our-story', '/visit']) if (!hasRoute(header, link)) errors.push(`${where}: header lost ${link}`);
  if (hasRoute(html, '/catering')) errors.push(`${where}: links to catering`);
  if (route === 'visit') {
    const joined = tables(main).flat().map(row => row.text).join(' ');
    const hours = /mon/.test(norm(joined)) && /thu/.test(norm(joined)) && /fri/.test(norm(joined)) && /sun/.test(norm(joined))
      && /5\s*pm/.test(norm(joined)) && /1\s*pm/.test(norm(joined)) && /10\s*pm/.test(norm(joined));
    if (!hours) errors.push(`${where}: hours table should show Mon–Thu 5 pm–10 pm and Fri–Sun 1 pm–10 pm`);
    const text = visible(main);
    if (!/food court/i.test(text) || !/walk straight/i.test(text) || !/blue/i.test(text)) errors.push(`${where}: directions should say enter the food court, walk straight in, blue sign`);
    if (!hrefs(main).some(href => href.startsWith(ORDER))) errors.push(`${where}: pickup should use the existing Order online link`);
    if (!hrefs(main).some(href => href.replace(/\/$/, '') === DASH.replace(/\/$/, ''))) errors.push(`${where}: delivery should use the existing DoorDash link`);
    const notes = comments(html).filter(note => note.includes(OWNER));
    if (notes.length !== 1) errors.push(`${where}: expected the owner confirmation comment once`);
  }
  if (route !== 'visit' && (html.includes(OWNER) || html.includes('CONFIRM WITH OWNER'))) errors.push(`${where}: owner confirmation comment belongs only on /visit`);
  if (route === 'korean-shaved-ice') {
    const compare = tables(main).flat().map(row => row.text).join(' ');
    if (!/milk/i.test(compare) || !/shaved|snowflake|bingsu/i.test(compare)) errors.push(`${where}: comparison table should use the supported milk-snow facts`);
    if (!/snowflake/i.test(visible(main)) || !/garden grove/i.test(visible(main))) errors.push(`${where}: name the Korean snowflake machine and Garden Grove`);
  }
  if (route === 'late-night-dessert-garden-grove') {
    if (!hasRoute(main, '/visit') || !hasRoute(main, '/menu')) errors.push(`${where}: link to /visit and /menu in the page`);
    const text = norm(visible(main));
    if (!/(?:2|two)\s*(?:-|to|and)\s*(?:4|four)/.test(text) || !/(?:1|one)\s*(?:-|to|or)\s*(?:2|two)/.test(text)) errors.push(`${where}: mention sharing bowls and solo cups`);
  }
  if (route === 'bingsu-flavors-prices') checkPrices(main, menu, where, errors);
  if (route === 'bingsu-orange-county' && (!hasRoute(main, '/visit') || !hasRoute(main, '/bingsu-flavors-prices'))) {
    errors.push(`${where}: link to /visit and /bingsu-flavors-prices`);
  }
  if (route === 'dessert-garden-grove') {
    const text = visible(main);
    for (const word of ['bingsu', 'cup', 'croffle', 'mochi', 'QT Golden Market Place']) {
      if (!text.toLowerCase().includes(word.toLowerCase())) errors.push(`${where}: mention ${word}`);
    }
  }
  if (route === 'croffles-garden-grove') checkCroffles(main, menu, where, errors);
  return errors;
}

function pagePath(dir, slug) {
  const file = slug === 'index' ? 'index.html' : `${slug}.html`;
  const direct = path.join(dir, file);
  const nested = path.join(dir, slug, 'index.html');
  if (fs.existsSync(direct)) return direct;
  if (slug !== 'index' && fs.existsSync(nested)) return nested;
  return '';
}

function readPage(dir, slug) {
  const file = pagePath(dir, slug);
  return file ? fs.readFileSync(file, 'utf8') : '';
}

export function checkSite(dir = ROOT) {
  const errors = [];
  const menuHtml = readPage(dir, 'menu');
  if (!menuHtml) return ['menu.html is missing, so prices cannot be checked'];
  const menu = parseMenu(menuHtml);
  const cookieBowl = menuHtml.match(/<article\b[^>]*id="menu-item-cookies-and-cream"[^>]*>[\s\S]*?<\/article>/i)?.[0];
  if (!cookieBowl || /brownie/i.test(cookieBowl)) errors.push('Review the Cookies and Cream Bowl ingredients against the approved recipe');
  const live = menu.items.filter(item => !item.soon);
  if (menu.items.some(item => item.name === 'Plain Croffle')) errors.push('Plain Croffle is a bowl add-on only');
  if (live.filter(item => item.category === 'classic').length < 5) errors.push('menu parse: classic bowls');
  if (menu.items.some(item => item.name === 'Sweet Potato Cream Bingsu')) errors.push('menu parse: Sweet Potato Cream Bingsu should be hidden');
  if (!live.some(item => item.name === 'Cookies and Cream' && item.category === 'classic')) errors.push('menu parse: Cookies and Cream should be in Basic');
  if (!menu.items.some(item => item.name === 'Honeycomb x2' && item.soon)) errors.push('menu parse: Honeycomb x2 should be coming soon');
  if (menu.items.some(item => /cheesecake|viet coffee|taiyaki|hojicha/i.test(item.name) && !item.soon)) errors.push('menu parse: a hidden item is marked available');
  for (const slug of SEVEN) {
    const html = readPage(dir, slug);
    if (!html) errors.push(`/${slug}: page file is missing`);
    else errors.push(...checkPage(slug, html, menu));
  }
  for (const slug of ['index', 'menu', 'our-story']) {
    const html = readPage(dir, slug);
    if (!html) errors.push(`${slug}.html is missing`);
    else checkShop(jsonBlocks(html), slug === 'index' ? '/' : `/${slug}`, errors);
  }
  for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(dir, file), 'utf8');
    if (!/<footer\b/i.test(html)) continue;
    const footer = footerOf(html);
    if (!/guides/i.test(visible(footer)) || GUIDES.some(slug => !hasRoute(footer, `/${slug}`))) errors.push(`${file}: footer Guides missing a guide link`);
    if (hasRoute(footer, '/catering')) errors.push(`${file}: footer links to catering`);
  }
  const sitemap = path.join(dir, 'sitemap.xml');
  const locs = fs.existsSync(sitemap) ? [...fs.readFileSync(sitemap, 'utf8').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1]) : [];
  for (const slug of [...KEEP.filter(name => name !== 'index'), ...GUIDES]) {
    if (!locs.includes(`${SITE}/${slug}`)) errors.push(`sitemap.xml missing ${SITE}/${slug}`);
  }
  if (!locs.includes(`${SITE}/`)) errors.push('sitemap.xml missing the homepage');
  const dist = path.join(ROOT, 'dist');
  if (dir === ROOT && fs.existsSync(path.join(dist, 'menu.html'))) {
    for (const slug of [...SEVEN, 'index', 'menu', 'our-story', 'privacy']) {
      const source = pagePath(ROOT, slug);
      const built = pagePath(dist, slug);
      if (!built) errors.push(`dist is missing ${slug}`);
      else if (fs.readFileSync(source) .equals && !fs.readFileSync(source).equals(fs.readFileSync(built))) {
        errors.push(`dist/${path.basename(source)} does not match the page file`);
      }
    }
  }
  return errors;
}

function selfTest() {
  const menu = parseMenu(fs.readFileSync(path.join(ROOT, 'menu.html'), 'utf8'));
  const errors = [];
  const expect = (name, price, soon = false) => {
    const item = menu.items.find(entry => entry.name === name);
    if (!item) errors.push(`self-test: missing ${name}`);
    else if (Boolean(item.soon) !== soon) errors.push(`self-test: ${name} soon flag`);
    else if (cents(item.price) !== cents(price)) errors.push(`self-test: ${name} is ${item.price}, expected ${price}`);
  };
  expect('Mango', '$14.99');
  expect('Cinnamon Toast Crunch', '$13.99');
  expect('Biscoff Caramel Cup', '$10.99');
  expect('Lychee Heaven', '$17.99');
  expect('Shine Muscat Aloe Bingsu', '$17.99');
  expect('Half & Half', '$15.99');
  if (JSON.stringify(menu.fruits) !== JSON.stringify([['Mango',0],['Strawberry',0],['Lychee',150],['Shine Muscat',150]])) errors.push('Review Half & Half prices');
  if (menu.items.filter(i => i.category === 'half').length !== 1) errors.push('Expected a single configurable bowl');
  expect('Injeolmi Croffle', '$7.99');
  expect('Biscoff Caramel Croffle', '$7.99');
  expect('Matcha Strawberry Biscoff', '$16.99');
  expect('Single-Origin Hand Dripped Iced Coffee', '$5.99');
  expect('Cookies and Cream', '$14.99');
  expect('Honeycomb x2', '$18.99', true);
  expect('House Cream', '$8.99', true);
  if (menu.items.some(item => /Strawberry Cheesecake|Viet Coffee|Hojicha|taiyaki|Sweet Potato Cream/i.test(item.name))) errors.push('self-test: hidden item leaked into the menu');
  const rows = tables('<table><tr><td>Mango Jelly Cup</td><td>$10.99</td></tr><tr><td>Mango</td><td>$14.99</td></tr></table>');
  const names = ['Mango', 'Mango Jelly Cup'];
  if (rows[0].some(row => phraseAt(row.text, 'Mango', names) && rowHasPrice(row.text, '$14.99') && /jelly/i.test(row.text))) {
    errors.push('self-test: Mango matched Mango Jelly Cup');
  }
  const facts = catalogFacts(menu);
  if (hitsForbidden('Dubai Chocolate Strawberry Mochi is $7.99.', facts).includes('Dubai Chocolate Strawberry')) {
    errors.push('self-test: mochi was treated as the waffle');
  }
  if (!hitsForbidden('Plain ice is frozen water.', facts).length) errors.push('self-test: plain ice was allowed');
  if (hitsForbidden('House Cream Top is $2.', facts).some(hit => /house cream/i.test(hit))) errors.push('self-test: House Cream Top was banned');
  if (sentences('Bowls are $14.99 to $18.99. Cups are $10.99.') !== 2) errors.push('self-test: sentence count');
  const sample = checkPage('korean-shaved-ice', fixture('korean-shaved-ice', 'Sweet Snow serves milk-snow bingsu in Garden Grove until 10 pm daily.'), menu);
  if (sample.some(error => /forbidden|comparison|snowflake|opening answer/.test(error))) errors.push(`self-test fixture failed early: ${sample.join('; ')}`);
  const bad = checkPage('korean-shaved-ice', fixture('korean-shaved-ice', 'Sweet Snow serves milk-snow bingsu in Garden Grove until 10 pm daily.', 'Plain ice is shaved into small pieces.'), menu);
  if (!bad.some(error => /unsupported shaved-ice contrast/.test(error))) errors.push('self-test: unsupported contrast did not fail');
  return errors;
}

function fixture(route, lead, extra = '') {
  const faq = [['Where is Sweet Snow?', 'Sweet Snow is in Garden Grove and open until 10 pm daily.'], ['What is bingsu?', 'Bingsu is Korean shaved ice made with milk snow.']];
  const shop = {
    '@context': 'https://schema.org', '@type': 'IceCreamShop', '@id': `${SITE}/#business`, name: 'Sweet Snow',
    address: { '@type': 'PostalAddress', streetAddress: '9772 Garden Grove Blvd', addressLocality: 'Garden Grove', addressRegion: 'CA', postalCode: '92844', addressCountry: 'US' },
    geo: { '@type': 'GeoCoordinates', latitude: 33.7729, longitude: -117.9619 },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '17:00', closes: '22:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday', 'Saturday', 'Sunday'], opens: '13:00', closes: '22:00' }
    ]
  };
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Sweet Snow', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: route, item: `${SITE}/${route}` }
  ]};
  const faqLd = { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const guides = GUIDES.map(slug => `<a href="/${slug}">${slug}</a>`).join('');
  return `<!doctype html><html><head><title>${route}</title><meta name="description" content="${lead}">
    <link rel="canonical" href="${SITE}/${route}">
    <script type="application/ld+json">${JSON.stringify(shop)}</script>
    <script type="application/ld+json">${JSON.stringify(crumbs)}</script>
    <script type="application/ld+json">${JSON.stringify(faqLd)}</script></head><body>
    <header><nav><a href="/">Home</a><a href="/menu">Menu</a><a href="/our-story">Our story</a><a href="/visit">Find us</a></nav></header>
    <main><h1>${route}</h1><p>${lead}</p>
      <table><tr><th>Sweet Snow milk snow</th><td>100% milk shaved on a Korean snowflake machine</td></tr></table>
      <p>An authentic snowflake machine in Garden Grove. ${extra}</p>
      <h3>${faq[0][0]}</h3><p>${faq[0][1]}</p><h3>${faq[1][0]}</h3><p>${faq[1][1]}</p>
    </main><footer><h2>Guides</h2>${guides}<a href="/privacy">Privacy</a></footer></body></html>`;
}

const hashing = text => crypto.createHash('sha256').update(text).digest('hex');
void hashing;

if (process.argv.includes('--self-test')) {
  const errors = selfTest();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('self-test ok');
  process.exit(0);
}

const errors = checkSite(ROOT);
if (errors.length) {
  console.error(`${errors.length} guide check${errors.length === 1 ? '' : 's'} failed`);
  console.error(errors.map(error => `- ${error}`).join('\n'));
  process.exit(1);
}
console.log('guide checks passed');
