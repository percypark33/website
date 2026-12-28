/* Guide pages: short, answer-first pages for people searching for bingsu,
   croffles and late-night dessert in Garden Grove.

   Owner revision, Dec 18: keep prices in tables only. Do not repeat dollar
   ranges in introductions, descriptions, photo captions or FAQ answers.

   Every name, ingredient, price and hour comes from the same menu and settings
   files the menu page uses (through ctx.site), so a price changed in the menu
   file changes here too. Items marked Coming Soon are never listed.
   The FAQs below are shown on the page and repeated, word for word, as
   FAQPage data in the <head> (pages.mjs → head). */
import { e, header, footer, ICON, money } from './pages.mjs';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = [1, 2, 3, 4, 5, 6, 0]; // Monday first
const BOWL_SERVES = '2–4';
const CUP_SERVES = '1–2';

/* The six guides, in the order they appear in the footer. */
export const GUIDES = [
  ['/korean-shaved-ice', 'Korean shaved ice'],
  ['/late-night-dessert-garden-grove', 'Late-night dessert'],
  ['/bingsu-flavors-prices', 'Bingsu flavors & prices'],
  ['/bingsu-orange-county', 'Bingsu in Orange County'],
  ['/dessert-garden-grove', 'Dessert in Garden Grove'],
  ['/croffles-garden-grove', 'Croffles in Garden Grove']
];

export const GUIDE_PAGES = {
  koreanShavedIce: {
    file: 'korean-shaved-ice.html', path: '/korean-shaved-ice', bodyClass: 'page-guide', crumb: 'Korean Shaved Ice', noMenuSchema: true,
    title: 'Korean Shaved Ice (Bingsu) in Garden Grove | Sweet Snow',
    ogTitle: 'Korean Shaved Ice (Bingsu) in Garden Grove | Sweet Snow',
    description: 'Snowflake bingsu made from 100% milk on an authentic Korean snowflake machine, inside QT Golden Market Place in Garden Grove. Open until 10 pm daily.'
  },
  lateNight: {
    file: 'late-night-dessert-garden-grove.html', path: '/late-night-dessert-garden-grove', bodyClass: 'page-guide', crumb: 'Late-Night Dessert', noMenuSchema: true,
    title: 'Late-Night Dessert in Garden Grove | Open Until 10 pm | Sweet Snow',
    ogTitle: 'Late-Night Dessert in Garden Grove | Sweet Snow',
    description: 'Sweet Snow is open until 10 pm daily in Garden Grove. Share a Korean bingsu bowl (serves 2–4) or grab a cup (serves 1–2) inside QT Golden Market Place.'
  },
  flavorsPrices: {
    file: 'bingsu-flavors-prices.html', path: '/bingsu-flavors-prices', bodyClass: 'page-guide', crumb: 'Bingsu Flavors & Prices', noMenuSchema: true,
    title: 'Bingsu Flavors & Prices | Sweet Snow Garden Grove',
    ogTitle: 'Bingsu Flavors & Prices | Sweet Snow Garden Grove',
    description: 'Compare prices and serving sizes for Basic, Special and Fruit Half & Half bowls, cup bingsu and toppings at Sweet Snow in Garden Grove.'
  },
  orangeCounty: {
    file: 'bingsu-orange-county.html', path: '/bingsu-orange-county', bodyClass: 'page-guide', crumb: 'Bingsu in Orange County', noMenuSchema: true,
    title: 'Bingsu in Orange County | Sweet Snow in Garden Grove',
    ogTitle: 'Bingsu in Orange County | Sweet Snow in Garden Grove',
    description: 'Find Korean milk-snow bingsu in Orange County at Sweet Snow, a family-owned shop inside QT Golden Market Place in Garden Grove.'
  },
  dessertGardenGrove: {
    file: 'dessert-garden-grove.html', path: '/dessert-garden-grove', bodyClass: 'page-guide', crumb: 'Dessert in Garden Grove', noMenuSchema: true,
    title: 'Dessert in Garden Grove | Bingsu, Croffles & Mochi | Sweet Snow',
    ogTitle: 'Dessert in Garden Grove | Sweet Snow',
    description: 'Korean bingsu bowls, cup bingsu, croffles and house-made mochi inside the QT Golden Market Place food court in Garden Grove. Open until 10 pm daily.'
  },
  croffles: {
    file: 'croffles-garden-grove.html', path: '/croffles-garden-grove', bodyClass: 'page-guide', crumb: 'Croffles in Garden Grove', noMenuSchema: true,
    title: 'Croffles in Garden Grove | Flavors & Prices | Sweet Snow',
    ogTitle: 'Croffles in Garden Grove | Sweet Snow',
    description: 'What a croffle is, every Sweet Snow croffle flavor and price, and what to pair it with. Inside QT Golden Market Place in Garden Grove.'
  }
};

/* ---------- facts from the menu and settings files ---------- */

const clock = time => {
  const [h, m] = String(time).split(':').map(Number);
  const hour = h % 12 || 12;
  return `${hour}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`;
};
const span = hours => (hours ? `${clock(hours.open)} – ${clock(hours.close)}` : 'Closed');

/* "Monday–Thursday 5 pm – 10 pm and Friday–Sunday 1 pm – 10 pm", worked out from the schedule. */
function hourGroups(site) {
  const groups = [];
  for (const d of WEEK) {
    const text = span(site.schedule?.[d]);
    const last = groups[groups.length - 1];
    if (last && last.text === text) last.days.push(d); else groups.push({ text, days: [d] });
  }
  return groups.map(g => ({ ...g, label: g.days.length > 1 ? `${DAYS[g.days[0]]}–${DAYS[g.days[g.days.length - 1]]}` : DAYS[g.days[0]] }));
}

export function facts(site) {
  const live = list => (list || []).filter(i => !i.comingSoon);
  const priced = site.showPrices;
  const range = items => {
    const p = items.flatMap(i => i.premiumHalf ? [i.price, i.price + 2 * i.premiumHalf] : [i.price]).filter(v => v !== null && v !== undefined);
    if (!priced || !p.length) return '';
    const lo = Math.min(...p), hi = Math.max(...p);
    return lo === hi ? money(lo) : `${money(lo)}–${money(hi)}`;
  };
  const groups = { classic: live(site.groups.classic), special: live(site.groups.special), half: live(site.groups['half-half']) };
  const bowls = [...groups.classic, ...groups.special, ...groups.half];
  const cups = live(site.cups);
  const croffles = live(site.croffles);
  const mochi = live(site.mochi);
  const closes = [...new Set(WEEK.map(d => site.schedule?.[d]?.close).filter(Boolean))];
  const D = site.SETTINGS.drinksSoon || {};
  const coffee = D.show ? (D.items || []).find(i => i.badge === 'Available now' && /coffee/i.test(i.name)) : null;
  const hours = hourGroups(site);
  return {
    priced, groups, bowls, cups, croffles, mochi, coffee, range,
    hours, hoursText: hours.map(g => `${g.label} ${g.text}`).join(' and '),
    // "until 10 pm daily" only while every day closes at the same time.
    lateText: closes.length === 1 && WEEK.every(d => site.schedule?.[d]) ? `until ${clock(closes[0])} daily` : '',
    close: closes.length === 1 && WEEK.every(d => site.schedule?.[d]) ? clock(closes[0]) : ''
  };
}

/* ---------- shared pieces ---------- */

const link = (ctx, href, label, out = false) => `<a class="link" href="${href}"${out ? ' target="_blank" rel="noopener noreferrer"' : ''}>${ctx.t(label)}${out ? ICON.out : ICON.arrow}</a>`;
const inline = (ctx, href, label) => `<a href="${href}">${ctx.t(label)}</a>`;

function actions(ctx, priceLink) {
  const { t, site } = ctx;
  const L = site.SETTINGS.links;
  return `<p class="guide-actions"><a class="btn btn-primary" href="${e(L.order)}" target="_blank" rel="noopener noreferrer" data-track="order">${ICON.cash}<span>${t('Order online')}</span></a><a class="btn btn-quiet" href="${e(L.maps)}" target="_blank" rel="noopener" data-track="directions">${ICON.pin}<span>${t('Get directions')}</span></a>${priceLink ? link(ctx, priceLink, 'See prices') : link(ctx, '/menu', 'Explore the menu')}<span class="status" data-status></span></p>`;
}

function intro(ctx, { kicker, title, answer, item, priceLink }) {
  const photo = item?.photo ? `<a class="guide-photo" href="/menu#${item.id}">${ctx.img(item.photo, 'card', { alt: ctx.ta(item.name), sizes: '(max-width: 759px) 230px, 400px', eager: true })}</a>` : '';
  return `<header class="guide-head wrap">
    <div class="guide-copy">
      <p class="kicker">${ctx.t(kicker)}</p>
      <h1 id="guide-title">${ctx.t(title)}</h1>
      <p class="lead guide-answer">${ctx.t(answer)}</p>
      ${actions(ctx, priceLink)}
    </div>
    ${photo}
  </header>`;
}

/* Three short numbers under the opening answer. */
function factStrip(ctx, items) {
  return `<dl class="guide-facts wrap">${items.map(([big, small]) => `<div><dt>${ctx.t(small)}</dt><dd>${ctx.t(big)}</dd></div>`).join('')}</dl>`;
}

function table(ctx, { caption, head, rows, cls = '' }) {
  const { t } = ctx;
  return `<div class="table-scroll"><table class="guide-table${cls ? ' ' + cls : ''}">
      <caption>${t(caption)}</caption>
      <thead><tr>${head.map(h => `<th scope="col">${t(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr${r.attrs || ''}>${r.cells.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td${r.num?.includes(i) ? ' class="num"' : ''}${head[i] ? ` data-label="${t(head[i])}"` : ''}>${c}</td>`)).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

/* The full week, one row per day. Today's row is marked by the page script (data-hours / data-days). */
export function hoursTable(ctx, caption = 'Sweet Snow hours') {
  const { t, site } = ctx;
  return table(ctx, {
    caption, head: ['Day', 'Hours'], cls: 'hours-table',
    rows: WEEK.map(d => ({ attrs: ` data-days="${d}"`, cells: [t(DAYS[d]), t(span(site.schedule?.[d]))] }))
  }).replace('<table class="guide-table hours-table">', '<table class="guide-table hours-table" data-hours>');
}

/* Visible questions (H3 + short answer) and the same words as FAQPage data. */
function faqs(ctx, items, title = 'Questions we hear at the counter') {
  ctx.faqs = items;
  return `<section class="guide-faq wrap" aria-labelledby="guide-faq-title">
    <h2 id="guide-faq-title">${ctx.t(title)}</h2>
    <div class="qa-list">${items.map(([q, a]) => `<div class="qa"><h3>${ctx.t(q)}</h3><p>${ctx.t(a)}</p></div>`).join('')}</div>
  </section>`;
}

function section(ctx, id, title, body, cls = '') {
  return `<section class="guide-sec wrap${cls ? ' ' + cls : ''}" aria-labelledby="${id}">
    <h2 id="${id}">${ctx.t(title)}</h2>
    ${body}
  </section>`;
}

const para = (ctx, text) => `<p>${ctx.t(text)}</p>`;

/* Photos of real menu items, each linking to its card on the menu. */
function tiles(ctx, items, { cls = '' } = {}) {
  const { t, ta, img } = ctx;
  return `<ul class="guide-tiles${cls ? ' ' + cls : ''}">${items.filter(i => i && i.photo).map(i => `<li><a href="/menu#${i.id}">${img(i.photo, 'card', { alt: ta(i.kind === 'cup' ? i.name + ' bingsu' : i.name), sizes: '(max-width: 599px) 44vw, 220px' })}<span class="tile-name">${t(i.name)}</span></a></li>`).join('')}</ul>`;
}

const pickNames = (list, names) => names.map(n => list.find(i => i.name === n)).filter(Boolean);

function moreGuides(ctx, current) {
  return `<nav class="guide-more wrap" aria-labelledby="guide-more-title">
    <h2 id="guide-more-title">${ctx.t('Keep exploring')}</h2>
    <ul>${[...GUIDES, ['/menu', 'Full menu'], ['/visit', 'Hours & directions'], ['/our-story', 'Our story']].filter(([href]) => href !== current).map(([href, label]) => `<li><a href="${href}">${ctx.t(label)}${ICON.arrow}</a></li>`).join('')}</ul>
  </nav>`;
}

function page(ctx, path, body) {
  return `${header(ctx, 'guide')}
<main id="main" class="guide-page" aria-labelledby="guide-title">
  ${body}
  ${moreGuides(ctx, path)}
</main>
${footer(ctx)}`;
}

/* Rows for a list of bowls or cups: name, what is in it, price. */
const itemRows = (ctx, items) => items.map(i => ({
  num: [2],
  cells: [inline(ctx, '/menu#' + i.id, i.name), ctx.t(i.ing), ctx.site.showPrices && i.price !== null ? e(money(i.price)) : '']
}));

const sizeRows = (ctx, F) => [
  { num: [2], cells: [ctx.t('Full bowl (Basic, Special, Fruit Half & Half)'), ctx.t(BOWL_SERVES + ' people'), e(F.range(F.bowls))] },
  { num: [2], cells: [ctx.t('Cup bingsu'), ctx.t(CUP_SERVES + ' people'), e(F.range(F.cups))] }
];

/* ---------- 2. Korean shaved ice ---------- */

export function koreanShavedIce(ctx) {
  const { site } = ctx;
  const F = facts(site);
  const b = site.brand;
  const answer = `Bingsu, also spelled bingsoo, is Korean shaved ice. We serve it ${F.lateText || F.hoursText} at Sweet Snow in Garden Grove, where we shave a 100% milk base into soft flakes.`;
  const compare = table(ctx, {
    caption: 'Milk snow and regular shaved ice',
    head: ['Dessert', 'What goes in the bowl', 'Example'],
    rows: [
      ['Regular shaved ice', 'Shaved ice with toppings', 'In Korea, shaved ice topped with sweet red bean is called patbingsu.'],
      ['Sweet Snow bingsu', 'A 100% milk base shaved into soft, creamy flakes', 'Our Injeolmi pairs milk snow with roasted soybean powder, crushed almonds, red bean, condensed milk and mochi.']
    ].map(r => ({ cells: r.map(c => ctx.t(c)) })),
    cls: 'compare-table stack'
  });
  const classics = pickNames(F.groups.classic, ['Injeolmi', 'Black Sesame', 'Mango', 'Strawberry']);
  return page(ctx, '/korean-shaved-ice', `${intro(ctx, { kicker: 'Korean shaved ice · Garden Grove', title: 'Korean Shaved Ice in Garden Grove', answer, item: F.groups.classic[0] })}
  ${factStrip(ctx, [['100% milk', 'Our snow'], [F.close, 'Daily closing time'], [BOWL_SERVES, 'People per full bowl']].filter(([big]) => big))}
  ${section(ctx, 'what-is', 'What makes it snowflake bingsu?', `${para(ctx, 'Snowflake bingsu gets its name from the delicate flakes that look like freshly fallen snow. The milk gives each spoonful a soft, creamy texture.')}
    ${para(ctx, 'We shave our milk base on an authentic Korean snowflake machine. We cut fruit fresh every day and make our syrups in house.')}`)}
  ${section(ctx, 'milk-vs-ice', 'Milk snow vs. regular shaved ice', `${para(ctx, 'Start with the base. In our bowls, the milk is in the snow itself.')}
    ${compare}`)}
  ${section(ctx, 'sizes', 'Bowl or cup', `${table(ctx, { caption: 'Bingsu sizes and prices at Sweet Snow', head: ['Size', 'Serves', 'Price'], rows: sizeRows(ctx, F), cls: 'stack' })}
    <p class="guide-note">${ctx.t('Every flavor and price is on the')} ${inline(ctx, '/bingsu-flavors-prices', 'bingsu flavors & prices guide')}.</p>`)}
  ${section(ctx, 'classics', 'Korean classics to start with', `${para(ctx, 'If you like red bean, try Injeolmi or Black Sesame. For fresh fruit over milk snow, choose Mango or Strawberry.')}
    ${tiles(ctx, classics)}`)}
  ${faqs(ctx, [
    ['What is bingsu?', 'Bingsu, also spelled bingsoo, is a Korean shaved ice dessert. At Sweet Snow, our milk base is shaved into soft snow and layered with fruit, syrups and toppings.'],
    ['What is snowflake bingsu?', 'Snowflake bingsu is shaved milk ice with delicate flakes that resemble snow. We make ours from 100% milk on an authentic snowflake machine from Korea.'],
    ['How is milk snow different from regular shaved ice?', 'We use a 100% milk base. The snowflake machine turns it into fine, creamy flakes that melt on your tongue.'],
    ['Where can I get Korean shaved ice in Garden Grove?', `Sweet Snow is inside the QT Golden Market Place food court at ${b.street}, ${b.city}. Enter the food court, walk straight in and look for our blue Sweet Snow sign.`]
  ])}`);
}

/* ---------- 3. Late-night dessert ---------- */

export function lateNight(ctx) {
  const { site } = ctx;
  const F = facts(site);
  const b = site.brand;
  const answer = `Sweet Snow serves Korean bingsu ${F.lateText || F.hoursText} inside QT Golden Market Place in Garden Grove. Share a bowl after dinner or pick a cup for yourself.`;
  const compare = table(ctx, {
    caption: 'Sharing bowl or solo cup',
    head: ['', 'Full bowl', 'Cup bingsu'],
    rows: [
      ['Serves', BOWL_SERVES + ' people', CUP_SERVES + ' people'],
      ...(F.priced ? [['Price', F.range(F.bowls), F.range(F.cups)]] : []),
      ['Flavors', `${F.bowls.length} bowls across Basic, Special and Fruit Half & Half`, `${F.cups.length} cup flavors`],
      ['Good for', 'Sharing after dinner with family or friends', 'A dessert of your own']
    ].map(r => ({ cells: r.map(c => ctx.t(c)) })),
    cls: 'compare-table stack'
  });
  const evening = pickNames([...F.bowls, ...F.cups], ['Lychee Heaven', 'Cookies and Cream', 'Mango Jelly Cup', 'Injeolmi Jollypong Cup']);
  return page(ctx, '/late-night-dessert-garden-grove', `${intro(ctx, { kicker: 'Late-night dessert · Garden Grove', title: 'Late-Night Dessert in Garden Grove', answer, item: F.bowls.find(i => i.name === 'Cookies and Cream') })}
  ${factStrip(ctx, [[F.close, 'Daily closing time'], [BOWL_SERVES, 'People per full bowl'], [CUP_SERVES, 'People per cup']].filter(([big]) => big))}
  ${section(ctx, 'hours', 'Weekly hours', `${hoursTable(ctx)}
    <p class="guide-note">${ctx.t('Entrance photos and directions are on our')} ${inline(ctx, '/visit', 'visit page')}.</p>`)}
  ${section(ctx, 'share-or-solo', 'Share a bowl or keep a cup', `${para(ctx, 'Our full bowls are made for the table. Cups are the same milk snow, sized for one or two.')}
    ${compare}`)}
  ${section(ctx, 'evening', 'Something for tonight', `${tiles(ctx, evening)}
    <p class="guide-note">${ctx.t('Availability changes through the day. Order online shows what we have right now, or see')} ${inline(ctx, '/menu', 'the full menu')}.</p>`)}
  ${faqs(ctx, [
    ['How late is Sweet Snow open?', `We’re open ${F.lateText || F.hoursText}. Hours are ${F.hoursText}.`],
    ['Can I get late-night dessert for pickup or delivery?', 'Yes. Use Order online for pickup, or order delivery through our DoorDash link.'],
    ['How many people does a bingsu bowl serve?', `A full bowl serves ${BOWL_SERVES} people. Cup bingsu serves ${CUP_SERVES}.`],
    ['Where is Sweet Snow?', `Inside the QT Golden Market Place food court at ${b.street}, ${b.city}. Walk straight in and look for our blue Sweet Snow sign.`]
  ])}`);
}

/* ---------- 4. Flavors & prices ---------- */

export function flavorsPrices(ctx) {
  const { site, t } = ctx;
  const F = facts(site);
  const answer = `A full bowl of bingsu serves ${BOWL_SERVES} people, and a cup serves ${CUP_SERVES}. Our Garden Grove shop is open ${F.lateText || F.hoursText} inside QT Golden Market Place.`;
  const names = list => list.map(i => inline(ctx, '/menu#' + i.id, i.name)).join(', ');
  const summary = table(ctx, {
    caption: 'Bingsu categories at a glance',
    head: ['Category', 'Serves', 'Price', 'Flavors'],
    rows: [
      ['Basic', BOWL_SERVES, F.groups.classic], ['Special', BOWL_SERVES, F.groups.special],
      ['Fruit Half & Half', BOWL_SERVES, F.groups.half], ['Cup Bingsu', CUP_SERVES, F.cups]
    ].filter(([, , list]) => list.length).map(([label, serves, list]) => ({ num: [2], cells: [t(label), t(serves), e(F.range(list)), names(list)] })),
    cls: 'summary-table stack'
  });
  // The public menu expands the raw tiers into individual topping flavors.
  const addOns = [{ items: [site.bowlExtra.name], serving: 'Full-size bowls', price: '+' + money(site.bowlExtra.price) }];
  for (const item of [...site.extraFruit, ...site.toppings]) {
    if (item.comingSoon) continue;
    const serving = site.extraFruit.includes(item) || item.en === 'House Cream Top' ? 'Full-size bowls' : 'Served on the side';
    const price = item.price === 0 ? 'Free' : money(item.price);
    const group = addOns.find(row => row.serving === serving && row.price === price);
    if (group) group.items.push(item.en);
    else addOns.push({ items: [item.en], serving, price });
  }
  const addOnTable = table(ctx, {
    caption: 'Toppings and add-ons',
    head: ['Add-on', 'Where it goes', 'Price'],
    rows: addOns.map(({ items, serving, price }) => ({ num: [2], cells: [items.map(t).join(', '), t(serving), F.priced ? t(price) : ''] })),
    cls: 'stack'
  });
  const catTable = (id, title, lead, list) => list.length ? section(ctx, id, title, `${para(ctx, lead)}
    ${table(ctx, { caption: title, head: ['Flavor', 'What’s in it', 'Price'], rows: [...itemRows(ctx, list), ...list.filter(i => i.premiumHalf).map(i => ({
      num: [2], cells: [t('Premium fruit'), t('Lychee or Shine Muscat, per half'), F.priced ? '+' + e(money(i.premiumHalf)) : '']
    }))], cls: 'menu-table stack' })}`) : '';
  return page(ctx, '/bingsu-flavors-prices', `${intro(ctx, { kicker: 'Menu guide · Garden Grove', title: 'Bingsu Flavors & Prices', priceLink: '#at-a-glance', answer, item: F.groups.half[0] })}
  ${section(ctx, 'at-a-glance', 'Basic, Special, Half & Half or Cup', `${para(ctx, 'For two fruit flavors in one bowl, try Fruit Half & Half. For a smaller serving of the same milk snow, choose a cup.')}
    ${summary}`)}
  ${catTable('classic', 'Basic bowls', `Serves ${BOWL_SERVES} per bowl.`, F.groups.classic)}
  ${catTable('special', 'Special bowls', `Serves ${BOWL_SERVES} per bowl.`, F.groups.special)}
  ${catTable('half-half', 'Fruit Half & Half bowls', `Two fruit flavors in one bowl. Serves ${BOWL_SERVES}.`, F.groups.half)}
  ${catTable('cups', 'Cup bingsu', site.cupMeta.blurb, F.cups)}
  ${section(ctx, 'add-ons', 'Toppings and add-ons', `${para(ctx, site.toppingsMeta.servingNote)}
    ${addOnTable}
    <p class="guide-note">${t(site.MENU.toppings?.freeNote || '')} ${inline(ctx, '/menu#toppings', 'See every topping with photos')}.</p>`)}
  <p class="wrap guide-note guide-avail">${t('For today’s pickup selection, check Order online.')}</p>
  ${faqs(ctx, [
    ['How many people does a bowl serve?', `Each full bowl serves ${BOWL_SERVES} people. Cup bingsu serves ${CUP_SERVES}.`],
    ['What is the difference between Basic and Special bingsu?', 'Basic bowls include Mango and Injeolmi. For a Special bowl, try Lychee Heaven with lychee and premium vanilla ice cream.'],
    ['What is Fruit Half & Half bingsu?', 'Two fruit flavors in one full bowl, half and half, over our milk snow.'],
    ['Can I add toppings?', `Yes. A fruit layer or House Cream Top can be added to full-size bowls. Other toppings are served on the side.`]
  ])}`);
}

/* ---------- 5. Bingsu in Orange County ---------- */

export function orangeCounty(ctx) {
  const { site, t } = ctx;
  const F = facts(site);
  const b = site.brand;
  const L = site.SETTINGS.links;
  const answer = `Our family makes Korean milk-snow bingsu in Garden Grove, Orange County. You’ll find Sweet Snow inside the QT Golden Market Place food court, open ${F.lateText || F.hoursText}.`;
  const points = [
    ['100% milk', 'Our milk base gives the snow its creamy texture.'],
    ['Korean snowflake machine', 'We shave it on an authentic snowflake machine from Korea.'],
    ['Fresh-cut daily', 'Our fruit is cut fresh every day.'],
    ['Our own syrups', 'Our syrups are house-made.']
  ];
  const plan = table(ctx, {
    caption: 'Plan your visit',
    head: ['', ''],
    rows: [
      ['Address', `${e(b.street)}, ${e(b.city)}`],
      ['Where inside', t('QT Golden Market Place food court. Walk straight in and look for our blue Sweet Snow sign.')],
      ['Hours', t(F.hoursText)],
      ['Pickup', `<a href="${e(L.order)}" target="_blank" rel="noopener noreferrer" data-track="order">${t('Order online')}</a>`],
      ['Delivery', `<a href="${e(L.delivery)}" target="_blank" rel="noopener" data-track="delivery">${t('Delivery with DoorDash')}</a>`]
    ].map(([k, v]) => ({ cells: [t(k), v] })),
    cls: 'plan-table'
  }).replace(/\s*<thead>[\s\S]*?<\/thead>/, '');
  const start = pickNames(F.bowls, ['Mango', 'Injeolmi', 'Lychee Heaven', 'Half & Half']);
  return page(ctx, '/bingsu-orange-county', `${intro(ctx, { kicker: 'Orange County · Garden Grove', title: 'Bingsu in Orange County', answer, item: F.groups.special[0] })}
  ${section(ctx, 'difference', 'What goes into our milk snow', `<ul class="guide-points">${points.map(([h, p]) => `<li><h3>${t(h)}</h3><p>${t(p)}</p></li>`).join('')}</ul>`)}
  ${section(ctx, 'plan', 'Finding us in Garden Grove', `${plan}
    <p class="guide-note">${t('Entrance photos are on our')} ${inline(ctx, '/visit', 'visit page')}.</p>`)}
  ${section(ctx, 'start', 'Where to start', `${para(ctx, 'First visit? Start with a fruit bowl or a Korean classic, then try a Special next time.')}
    ${tiles(ctx, start)}
    <p class="guide-note">${t('Compare every bowl and cup on the')} ${inline(ctx, '/bingsu-flavors-prices', 'flavors & prices guide')}.</p>`)}
  ${faqs(ctx, [
    ['Where can I get bingsu in Orange County?', `Sweet Snow is inside the QT Golden Market Place food court at ${b.street}, ${b.city}.`],
    ['What makes Sweet Snow bingsu different?', 'Our snow is 100% milk, shaved on an authentic Korean snowflake machine, with fresh-cut fruit daily and house-made syrups.'],
    ['Is Sweet Snow family-owned?', 'Yes. Sweet Snow is a family-owned Korean bingsu shop in Garden Grove.'],
    ['What are Sweet Snow’s hours?', `We’re open ${F.hoursText}.`]
  ])}`);
}

/* ---------- 6. Dessert in Garden Grove ---------- */

export function dessertGardenGrove(ctx) {
  const { site, t } = ctx;
  const F = facts(site);
  const b = site.brand;
  const answer = `Sweet Snow serves bingsu by the bowl or cup, golden croffles${F.mochi.length ? ' and house-made mochi' : ''} in Garden Grove. We’re inside the QT Golden Market Place food court, open ${F.lateText || F.hoursText}.`;
  const rows = [
    ['Bingsu bowl', 'Milk snow with fresh-cut fruit, house-made syrups and toppings', BOWL_SERVES, F.bowls, '/menu#menu-classic'],
    ['Cup bingsu', 'The same milk snow, layered in a cup', CUP_SERVES, F.cups, '/menu#single-cups'],
    ['Croffle', 'Croissant dough pressed in a waffle iron', '', F.croffles, '/menu#croffles'],
    ['Mochi', 'House-made premium mochi', '', F.mochi, '/menu#mochi']
  ].filter(r => r[3].length);
  const overview = table(ctx, {
    caption: 'Desserts at Sweet Snow',
    head: ['Dessert', 'What it is', 'Serves', 'Price'],
    rows: rows.map(([name, what, serves, items, href]) => ({ num: [3], cells: [inline(ctx, href, name), t(what), serves ? t(serves) : '', e(F.range(items))] })),
    cls: 'stack'
  });
  const show = [F.bowls.find(i => i.name === 'Mango') || F.bowls[0], F.cups[0], F.croffles.find(i => i.name === 'Biscoff Caramel Croffle') || F.croffles[0], F.mochi[0]];
  return page(ctx, '/dessert-garden-grove', `${intro(ctx, { kicker: 'Dessert · Garden Grove', title: 'Dessert in Garden Grove', answer, item: F.bowls.find(i => i.name === 'Strawberry') })}
  ${section(ctx, 'overview', 'Four ways to finish the night', `${para(ctx, 'Share a bowl, keep a cup to yourself, or pick something golden and flaky.')}
    ${overview}
    ${tiles(ctx, show)}`)}
  ${section(ctx, 'bingsu', 'Bingsu and cup bingsu', `${para(ctx, 'Our snow is 100% milk, shaved on an authentic Korean snowflake machine. Bowls are made for sharing, and cups are sized for one or two.')}
    <p class="guide-note">${inline(ctx, '/bingsu-flavors-prices', 'Every bingsu flavor and price')} · ${inline(ctx, '/korean-shaved-ice', 'What makes it Korean shaved ice')}</p>`)}
  ${section(ctx, 'croffles-mochi', 'Croffles and mochi', `${para(ctx, 'We press croissant dough in a waffle iron to make a golden, flaky croffle.' + (F.mochi.length ? ` We also make ${F.mochi.map(m => m.name).join(' and ')}.` : ''))}
    <p class="guide-note">${inline(ctx, '/croffles-garden-grove', 'Croffle flavors and prices')}</p>`)}
  ${section(ctx, 'hours', 'Hours', hoursTable(ctx))}
  ${faqs(ctx, [
    ['What desserts does Sweet Snow serve?', `Korean bingsu bowls, cup bingsu, croffles${F.mochi.length ? ' and house-made mochi' : ''}.`],
    ['Where is Sweet Snow in Garden Grove?', `Inside the QT Golden Market Place food court at ${b.street}, ${b.city}. Look for our blue Sweet Snow sign.`],
    ['How late is Sweet Snow open?', `We’re open ${F.lateText || F.hoursText}.`],
    ['Can I order dessert for pickup or delivery?', 'Yes. Use Order online for pickup, or order delivery through our DoorDash link.']
  ])}`);
}

/* ---------- 7. Croffles ---------- */

export function croffles(ctx) {
  const { site, t } = ctx;
  const F = facts(site);
  const answer = `A croffle is croissant dough pressed in a waffle iron until golden and flaky. We serve ours ${F.lateText || F.hoursText} at Sweet Snow inside QT Golden Market Place in Garden Grove.`;
  const croffleTable = table(ctx, {
    caption: 'Croffle flavors and prices', head: ['Croffle', 'Toppings', 'Price'], rows: [
      ...itemRows(ctx, F.croffles),
      { num: [2], cells: [inline(ctx, '/menu#' + site.bowlExtra.id, 'Plain Croffle'), t('Add to any bingsu bowl'), F.priced ? '+' + e(money(site.bowlExtra.price)) : ''] }
    ], cls: 'menu-table stack'
  });
  const cups = pickNames(F.cups, ['Cookies and Cream Cup', 'Injeolmi Jollypong Cup', 'Biscoff Caramel Cup']);
  const pairs = [
    ...cups.map(c => ({ num: [2], cells: [inline(ctx, '/menu#' + c.id, c.name), t(c.ing), F.priced ? e(money(c.price)) : ''] })),
    ...(F.coffee ? [{ num: [2], cells: [inline(ctx, '/menu#drinks', F.coffee.name), t(F.coffee.text), F.priced && F.coffee.price ? e(F.coffee.price) : ''] }] : [])
  ];
  return page(ctx, '/croffles-garden-grove', `${intro(ctx, { kicker: 'Croffles · Garden Grove', title: 'Croffles in Garden Grove', priceLink: '#flavors', answer, item: F.croffles.find(i => i.name === 'Biscoff Caramel Croffle') })}
  ${section(ctx, 'what', 'Choose your croffle', `${para(ctx, 'Choose a topped croffle or add a Plain Croffle to any bingsu bowl.')}
    ${tiles(ctx, F.croffles, { cls: 'guide-tiles-wide' })}`)}
  ${section(ctx, 'flavors', 'Croffle flavors and prices', `${croffleTable}
    <p class="guide-note">${inline(ctx, '/menu#croffles', 'See croffles on the menu')}</p>`)}
  ${pairs.length ? section(ctx, 'pair', 'Pair it with', `${para(ctx, 'A golden croffle goes well with something cold. Try a cup bingsu' + (F.coffee ? ' or our hand-dripped iced coffee.' : '.'))}
    ${table(ctx, { caption: 'Pairing ideas', head: ['Pair with', 'What’s in it', 'Price'], rows: pairs, cls: 'menu-table stack' })}`) : ''}
  ${faqs(ctx, [
    ['What is a croffle?', 'A croffle is croissant dough cooked in a waffle maker.'],
    ['What goes well with a croffle?', `Try it with a cup bingsu${F.coffee ? ' or our ' + F.coffee.name : ''}.`],
    ['Where can I check croffle availability?', 'Check Order online for pickup or DoorDash for delivery.']
  ])}`);
}

/* ---------- 1. Visit: the extra sections under the original entrance photos ---------- */

export function visitGuide(ctx) {
  const { t, site } = ctx;
  const F = facts(site);
  const b = site.brand;
  const L = site.SETTINGS.links;
  const steps = (id, title, items) => `<div class="visit-steps"><h2 id="${id}">${t(title)}</h2><ol>${items.map(s => `<li><span>${s}</span></li>`).join('')}</ol></div>`;
  return `<!-- [CONFIRM WITH OWNER: exact parking, seating, holiday hours, and pickup steps] -->
  <section class="guide-sec wrap visit-more" aria-label="${ctx.ta('Directions, pickup and delivery')}">
    ${steps('directions-title', 'Directions', [
      `${t('Head to')} <a href="${e(L.maps)}" target="_blank" rel="noopener" data-track="directions">${e(b.street)}, ${e(b.city)}</a>.`,
      t('Enter the QT Golden Market Place food court.'),
      t('Walk straight in.'),
      t('Look for our blue Sweet Snow sign.')
    ])}
    ${steps('pickup-title', 'Pickup', [
      `${t('Tap')} <a href="${e(L.order)}" target="_blank" rel="noopener noreferrer" data-track="order">${t('Order online')}</a> ${t('to see today’s pickup menu and availability.')}`,
      t('Place your order.'),
      t('Pick it up at Sweet Snow inside the food court.')
    ])}
    ${steps('delivery-title', 'Delivery', [
      `${t('Open our')} <a href="${e(L.delivery)}" target="_blank" rel="noopener" data-track="delivery">${t('DoorDash link')}</a>.`,
      t('Choose from the delivery menu.'),
      t('Review your order and delivery details in DoorDash.')
    ])}
  </section>
  ${faqs(ctx, [
    ['What are Sweet Snow’s hours?', `We’re open ${F.hoursText}.`],
    ['Where is Sweet Snow inside QT Golden Market Place?', 'Enter the food court and walk straight in. Look for our blue Sweet Snow sign.'],
    ['Can I order ahead for pickup?', 'Yes. Use Order online to see today’s pickup menu and availability.'],
    ['Do you deliver?', 'Delivery is available through our DoorDash link.']
  ], 'Visiting questions')}
  ${moreGuides(ctx, '/visit')}`;
}

export function visitAnswer(site) {
  const F = facts(site);
  const b = site.brand;
  return `Sweet Snow serves Korean milk-snow bingsu ${F.lateText || F.hoursText} inside the QT Golden Market Place food court at ${b.street}, ${b.city}. Walk straight in and look for our blue Sweet Snow sign.`;
}
