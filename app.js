{
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const still = matchMedia('(prefers-reduced-motion: reduce)');
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
const fmt = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;

/* ---------- sample data ---------- */
const O = [ // id, type, tab, name, shop, % off, days left, metres, art, bg, colour, colour 2, number colour, hot deal
  ['kicks', 'shop', 'Shoes', 'Canvas low-tops', 'Sole Street', 40, 2, 1000, 'shoe', '#f2674b', '#2f5f8f', '#f7d774', '#4fc24a', 1],
  ['knit', 'shop', 'Shoes', 'Knit runner', 'Pace & Co', 20, 2, 1500, 'shoe', '#86aec9', '#3d6c8c', '#a9583a', '#6d78cc', 1],
  ['mint', 'shop', 'Shoes', 'Featherlight trainer', 'Pace & Co', 20, 2, 1500, 'shoe', '#cfe9d6', '#3fb58d', '#8d4a34', '#dd62cf', 0],
  ['trail', 'shop', 'Shoes', 'Trail grip', 'Ridgeway Outdoor', 30, 2, 1500, 'shoe', '#c9a98d', '#a5a23a', '#5b4636', '#27b9c4', 1],
  ['court', 'shop', 'Shoes', 'Court high-top', 'Sole Street', 30, 2, 1500, 'boot', '#4a4f57', '#f0cf2f', '#1f6fb5', '#f08a3a', 0],
  ['tote', 'shop', 'Accessories', 'Leather tote', 'Marigold', 35, 4, 800, 'bag', '#f3c9b5', '#b8432f', '#7c2b20', '#dd62cf', 1],
  ['watch', 'shop', 'Accessories', 'Everyday watch', 'Quarter Past', 25, 6, 1200, 'watch', '#cdd9ef', '#4d5f9e', '#2f3b66', '#6d78cc', 0],
  ['shade', 'shop', 'Accessories', 'Round sunglasses', 'Marigold', 50, 1, 800, 'shades', '#ffd978', '#2c2430', '#8b5e2c', '#f08a3a', 1],
  ['tee', 'shop', 'Clothing', 'Striped tee', 'Threadline', 30, 3, 600, 'tee', '#bfe3ef', '#fff', '#e2574c', '#27b9c4', 0],
  ['jacket', 'shop', 'Clothing', 'Bomber jacket', 'Threadline', 45, 2, 600, 'jacket', '#f0a35a', '#2f6f73', '#1d484b', '#4fc24a', 1],
  ['dress', 'shop', 'Clothing', 'Summer dress', 'Marigold', 40, 5, 800, 'dress', '#f7c6da', '#d9447c', '#ffd978', '#dd62cf', 0],
  ['biry', 'food', 'Food', 'Family biryani', 'Copper Tiffin', 60, 1, 1000, 'bowl', '#b4622f', '#e0a52f', '#a8542a', '#4fc24a', 1],
  ['burg', 'food', 'Food', 'Cheese burger meal', 'Stack Counter', 20, 3, 50, 'burger', '#ffd978', '#d98a3a', '#6b3a22', '#f08a3a', 0],
  ['cafe', 'food', 'Food', 'Coffee and cake', 'Banyan Cafe', 25, 4, 180, 'cup', '#c9b19a', '#7d26cd', '#4a2c1c', '#6d78cc', 0],
  ['spa', 'spa', 'Wellness', 'Head and shoulder massage', 'Lotus Rooms', 20, 7, 60, 'lotus', '#bfe3d8', '#e58ab5', '#7fbf9a', '#27b9c4', 0]
].map(a => Object.fromEntries('id type tab name shop pct days m art bg c1 c2 col hot'.split(' ').map((k, i) => [k, a[i]])));
const offer = id => O.find(o => o.id === id), km = m => m < 1000 ? `${m} m` : `${m / 1000} km`;
// where each place sits around the viewer: offer id, compass degrees, height degrees, metres
const AR = [['burg', -8, 1, 50], ['spa', 7, 15, 60], ['cafe', 1.5, 8.5, 180, 1], ['tee', 27, 4, 90], ['kicks', 47, 12, 120], ['watch', 66, 7, 210, 1], ['biry', 88, 3, 75], ['tote', 109, 13, 110], ['knit', 134, 5, 140], ['jacket', 163, 11, 95], ['shade', 186, 3, 70], ['court', 206, 14, 230, 1], ['dress', 232, 6, 85], ['trail', 262, 11, 130], ['mint', 284, 2, 65], ['burg', 312, 10, 190, 1], ['tote', 333, 5, 100]].map(([id, az, el, m, dot]) => ({ id, az, el, m, dot }));
const EATS = [['Copper Tiffin', 'biry'], ['Banyan Cafe', 'cafe'], ['Stack Counter', 'burg'], ['Saffron Yard', 'biry'], ['Oven Lane', 'burg']];
const PEOPLE = [['asha', 'Asha', 'Sister', '#b8432f', 'Are you coming home for dinner?'], ['rohan', 'Rohan', 'Friend', '#2f6f73', 'Found a great biryani place near you'], ['meera', 'Meera', 'Work', '#4d5f9e', 'Moved our review to the big room'], ['home', 'Home', 'Family', '#7d26cd', 'Pick up some milk please']].map(([id, name, tag, col, last]) => ({ id, name, tag, col, last }));
const who = id => PEOPLE.find(p => p.id === id);
const fresh = () => ({ stack: [['welcome']], likes: ['Travelling'], tab: 'Shoes', q: '', sort: 0, saved: ['kicks', 'tee'], got: [], filter: ['food', 'shop', 'spa'], range: 250,
  alarms: [{ h: 7, m: 0, on: true }, { h: 8, m: 30, on: false }], meets: [{ t: 'Design review with Meera', h: Math.min(22, new Date().getHours() + 1), m: 0 }, { t: 'Coffee with Rohan', h: Math.min(23, new Date().getHours() + 2), m: 15 }],
  chats: Object.fromEntries(PEOPLE.map(p => [p.id, [[0, p.last]]])) });
let S = fresh(), yaw = -2, pitch = .09, vx = 0, timers = [], street, raf = 0, last = 0, dragged = false;
const later = (f, ms) => timers.push(setTimeout(f, ms));
const cur = () => S.stack[S.stack.length - 1];
const byDay = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const sortT = a => a.sort((x, y) => x.h * 60 + x.m - y.h * 60 - y.m);

/* ---------- pieces ---------- */
const b = (act, arg, cls, html, label, more = '') => `<button type="button" data-a="${act}" data-v="${esc(arg)}" class="${cls}"${label ? ` aria-label="${esc(label)}"` : ''} ${more}>${html}</button>`;
const top = t => `<div class="top">${b('back', '', '', ic('back'), 'Back')}<h3>${t}</h3></div>`;
const ticket = o => b('go', 'offer:' + o.id, 'tick', `${art(o.art, o.bg, o.c1, o.c2)}${o.hot ? FLAME : ''}<div><small>Discount up to</small><b style="color:${o.col}">${o.pct}%</b><small style="color:var(--ink);font-weight:600">${o.name}</small><span class="ft"><em>${o.days} day${o.days > 1 ? 's' : ''} left</em>${km(o.m)}</span></div>`, `${o.name} at ${o.shop}, up to ${o.pct} percent off, ${km(o.m)} away`);
const found = () => { const q = S.q.trim().toLowerCase(); let l = O.filter(o => q ? (o.name + o.shop + o.tab).toLowerCase().includes(q) : o.tab === S.tab); if (S.sort) l = [...l].sort(S.sort === 1 ? (a, z) => z.pct - a.pct : (a, z) => a.m - z.m);
  return l.length ? l.map(ticket).join('') : `<p class="empty">No offers match that. Try "shoes", "coffee" or "Marigold".</p>`; };
const code = o => 'BAE-' + o.id.toUpperCase().slice(0, 4) + o.pct;
const bars = s => { let x = 0, r = ''; for (let i = 0; i < 64; i++) { const w = 1 + (s.charCodeAt(i % s.length) * (i + 3)) % 3; if (i % 2 === 0) r += `<path d="M${x} 0h${w}v40h-${w}z"/>`; x += w; } return `<svg viewBox="0 0 ${x} 40" preserveAspectRatio="none" aria-hidden="true">${r}</svg>`; };

/* ---------- screens ---------- */
const V = {
  welcome: () => `<section class="scr ob">${LOGO}<p>Discover, before anyone else</p>${['Shopping', 'Travelling', 'Sightseeing', 'Exploring', 'Discovering'].map(x => b('like', x, 'chip' + (S.likes.includes(x) ? ' on' : ''), x, '', `aria-pressed="${S.likes.includes(x)}"`)).join('')}${b('start', '', 'btn', 'Continue')}</section>`,
  home: () => { const next = sortT([...S.meets]).find(x => x.h * 60 + x.m > new Date().getHours() * 60 + new Date().getMinutes()); return `<section class="scr"><div class="cap hi">${byDay()},<br>Thunderstorm today.</div>
    <div class="sec"><div class="head"><h3>Saved offers</h3>${b('go', 'saved', 'link', 'View all')}</div><div class="row">${S.saved.length ? S.saved.map((id, i) => { const o = offer(id); return b('go', 'offer:' + id, 'vou', `<small>${day(o.days)}</small><sup>Rs.</sup><b>${o.pct * 10}</b><small>Voucher for ${o.shop}</small>`); }).join('') : '<p class="empty">Tap the heart on an offer to keep it here.</p>'}</div></div>
    <div class="sec"><div class="head"><h3>Favourite restaurants</h3></div><div class="chips">${EATS.map(([n, id]) => b('go', 'offer:' + id, 'chip', n)).join('')}</div></div>
    <div class="sec"><div class="head"><h3>Bae's choice</h3>${b('go', 'offers', 'link', 'View all')}</div><div class="row">${[['jacket', 'jacket', '#f7a9c4', '#d9447c', '#ffd23f', 'Bring on', 'the sun', 'Sports collection'], ['dress', 'dress', '#ef5a2f', '#2c2430', '#ffd978', 'Evening', 'edit', 'Dresses'], ['tee', 'tee', '#7db9ec', '#fff', '#e2574c', 'Winter', 'layers', 'Winter tops'], ['shade', 'shades', '#ffd23f', '#2c2430', '#8b5e2c', 'Shady', 'days', 'Sunglasses', 1]].map(([id, k, bg, c, d, l1, l2, n, dk]) => b('go', 'offer:' + id, 'post', poster(k, bg, c, d, l1, l2, dk) + n)).join('')}</div></div>
    <div class="sec"><div class="head"><h3>After 30 minutes</h3></div><div class="chips">${b('go', 'offer:tee', 'chip on', 'Threadline sale starts')}${b('go', 'offer:burg', 'chip on', 'Cheese burger')}</div>${next ? b('go', 'plan', 'item', `<span class="ib">${ic('cal')}</span><div><b>${esc(next.t)}</b><small>Today, ${fmt(next.h, next.m)}</small></div>`) : ''}</div></section>`; },
  offers: () => `<section class="scr">${top('Offers')}<div class="search">${ic('srch')}<input id="q" type="search" value="${esc(S.q)}" placeholder="Search offers" aria-label="Search offers" autocomplete="off">${b('go', 'listen', '', ic('mic'), 'Search by voice')}</div>
    <div class="tabs" role="tablist">${['Shoes', 'Accessories', 'Clothing', 'Food'].map(t => b('tab', t, '', `<span>${t}</span>`, '', `role="tab" aria-selected="${!S.q && S.tab === t}"`)).join('')}</div>
    <div class="chips" style="padding-bottom:26px">${['Featured', 'Biggest', 'Nearest'].map((t, i) => b('sort', i, 'chip' + (S.sort === i ? ' on' : ''), t, '', `aria-pressed="${S.sort === i}"`)).join('')}</div><div id="list">${found()}</div></section>`,
  saved: () => `<section class="scr">${top('Saved offers')}<div style="padding-top:18px">${S.saved.map(offer).map(ticket).join('') || '<p class="empty">Nothing saved yet.</p>'}</div></section>`,
  offer: id => { const o = offer(id), sv = S.saved.includes(id), g = S.got.includes(id); return `<section class="scr dt"><div class="hero">${art(o.art, o.bg, o.c1, o.c2)}${b('back', '', 'rb l', ic('back'), 'Back')}${b('save', id, 'rb r' + (sv ? ' on' : ''), ic('heart'), sv ? 'Remove from saved' : 'Save offer', `aria-pressed="${sv}"`)}</div>
    <h2>${o.name}</h2><p>${o.shop}, ${km(o.m)} away</p><div class="big" style="color:${o.col}">${o.pct}%</div><p>off until ${day(o.days)}. Show the voucher at the counter; one per visit.</p>
    ${g ? `<div class="code"><small>Show this at ${o.shop}</small><b>${code(o)}</b>${bars(code(o))}</div>` : ''}<div class="two">${g ? '' : b('voucher', id, 'btn', 'Get voucher')}${b('go', 'map:' + id, 'btn alt', 'Directions')}</div></section>`; },
  listen: () => `<section class="scr lis"><i class="arc a"></i><i class="arc b"></i><i class="arc c"></i><div class="top">${b('back', '', '', ic('x'), 'Close')}</div><div class="say" aria-live="polite"><div id="heard">Listening…</div><div class="rep" id="rep">Pick a phrase, or type one below.</div></div>
    <div class="chips hints">${['Hello Bae', 'Explore around me', 'Wake me at 6:30 am', 'Take me home', 'Shoe offers nearby', 'Call Asha'].map(t => b('ask', t, 'chip', t)).join('')}</div>${b('ask', 'Hello Bae', 'bigmic', ic('mic'), 'Say Hello Bae')}
    <form id="askf"><div class="search"><input id="aski" placeholder="Type to Bae" aria-label="Type to Bae" autocomplete="off"><button aria-label="Send">${ic('send')}</button></div></form></section>`,
  ar: () => `<section class="scr ar" id="ar" tabindex="0" aria-label="AR street view. Drag, or use the arrow keys, to look around."><div id="tags"></div>${b('back', '', 'rnd x', ic('back'), 'Back')}${b('sheet', 'filter', 'rnd f', ic('fil'), 'Filter places')}
    <svg id="radar" viewBox="-44 -44 88 88" aria-hidden="true"><circle r="43" fill="rgba(52,46,48,.8)"/><path d="M0 0L-24-35A43 43 0 0124-35Z" fill="rgba(255,255,255,.3)"/><g id="blips"></g><circle r="4" fill="#fff"/></svg><div class="drag" id="drag">Drag to look around</div>
    <div class="row">${['biry', 'burg', 'spa', 'kicks', 'jacket'].map(offer).map(ticket).join('')}</div></section>`,
  map: id => { const o = offer(id), home = !o; return `<section class="scr mapv"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sample map with the route">${MAP}<path id="rt" d="${home ? R1 : R2}" fill="none" stroke="#7d26cd" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path id="done" d="${home ? R1 : R2}" fill="none" stroke="#cdb2e4" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${home ? '318 132' : '96 168'})"><path d="M0 0C-24-24-20-46 0-46S24-24 0 0Z" fill="#e2374b"/><circle cy="-28" r="8" fill="#fff"/></g><g id="me"><circle r="20" fill="#7d26cd" opacity=".2"/><circle r="10" fill="#fff"/><circle r="7" fill="#7d26cd"/></g></svg>
    <div class="turn">${b('back', '', '', ic('back'), 'Back')}<span id="ti">${ic('up')}</span><span id="tt">${home ? 'Home' : o.shop}</span></div>
    <div class="card"><div class="eta"><b id="em">${home ? 14 : Math.max(2, Math.round(o.m / 80))} min</b><span id="ed">${home ? '1.1 km' : km(o.m)} on foot</span></div><div class="two">${b('walk', id || '', 'btn', 'Start')}${home ? b('tell', '', 'btn alt', 'Tell Asha') : b('go', 'ar', 'btn alt', 'See in AR')}</div></div></section>`; },
  plan: () => `<section class="scr"><div class="head"><h3>Alarms</h3>${b('sheet', 'alarm', 'ib', ic('plus'), 'Add alarm')}</div>${sortT(S.alarms).map((a, i) => `<div class="item"><div><span class="t" style="opacity:${a.on ? 1 : .5}">${fmt(a.h, a.m)}</span></div><button type="button" class="sw" role="switch" data-a="sw" data-v="${i}" aria-checked="${a.on}" aria-label="Alarm ${fmt(a.h, a.m)}"></button>${b('delA', i, 'ib pl', ic('x'), 'Delete alarm ' + fmt(a.h, a.m))}</div>`).join('') || '<p class="empty">No alarms set.</p>'}
    <div class="head" style="margin-top:28px"><h3>Today's meetings</h3>${b('sheet', 'meet', 'ib', ic('plus'), 'Add meeting')}</div>${sortT(S.meets).map((a, i) => `<div class="item"><span class="ib">${ic('bell')}</span><div><b>${esc(a.t)}</b><small>${fmt(a.h, a.m)}, reminder 10 min before</small></div>${b('delM', i, 'ib pl', ic('x'), 'Delete ' + a.t)}</div>`).join('') || '<p class="empty">Nothing planned today.</p>'}</section>`,
  people: () => `<section class="scr"><div class="head"><h3>Messages and calls</h3></div>${PEOPLE.map(p => { const c = S.chats[p.id]; return `<div class="item">${b('go', 'chat:' + p.id, 'av', p.name[0], 'Open chat with ' + p.name, `style="background:${p.col}"`)}<button type="button" data-a="go" data-v="chat:${p.id}" style="flex:1;text-align:left"><b>${p.name}</b><small>${esc(c[c.length - 1][1])}</small></button>${b('go', 'call:' + p.id, 'ib', ic('phone'), 'Call ' + p.name)}</div>`; }).join('')}<div style="margin-top:28px">${b('go', 'map:', 'btn', 'Directions home', '', 'style="width:100%"')}</div></section>`,
  chat: id => { const p = who(id); return `<section class="scr chat"><div class="top">${b('back', '', '', ic('back'), 'Back')}<h3>${p.name}</h3>${b('go', 'call:' + id, '', ic('phone'), 'Call ' + p.name)}</div><div class="msgs" id="msgs" aria-live="polite">${S.chats[id].map(([me, t]) => `<div class="bub${me ? ' me' : ''}">${esc(t)}</div>`).join('')}</div><form id="sayf"><div class="search"><input id="sayi" placeholder="Message" aria-label="Message ${p.name}" autocomplete="off"><button aria-label="Send">${ic('send')}</button></div></form></section>`; },
  call: id => { const p = who(id); return `<section class="scr call"><div class="av" style="background:${p.col}">${p.name[0]}</div><h2>${p.name}</h2><p id="ct" aria-live="off">Calling…</p><div class="pad">${b('mute', '', '', ic('mic'), 'Mute', 'aria-pressed="false"')}${b('back', '', 'end', ic('phone'), 'End call')}${b('mute', '', '', ic('spk'), 'Speaker', 'aria-pressed="false"')}</div></section>`; }
};
const R1 = 'M110 520V404H214V268H318V140', R2 = 'M110 520V404H214V268H96V176';
const MAP = (() => { let r = '<path fill="#fff" d="M-200-100h800v1050h-800z"/>'; const xs = [-94, 6, 110, 214, 318, 422], ys = [32, 140, 268, 404, 520, 640, 760];
  xs.forEach((x, i) => ys.forEach((y, j) => { const w = (xs[i + 1] || 526) - x - 20, h = (ys[j + 1] || 880) - y - 20, X = x + 10, Y = y + 10; if (i === 3 && j === 2 || i === 1 && j === 0) { r += `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="8" fill="#cfe5bd"/>`; for (let k = 0; k < 5; k++) r += `<circle cx="${X + 14 + k * 15}" cy="${Y + 20 + (k * 37) % (h - 34)}" r="8" fill="#a9cc92"/>`; return; }
    const c = ['#e6dce9', '#ebe3dc', '#e3dfe8'][(i + j) % 3], m = Math.round(w * .55); r += `<rect x="${X}" y="${Y}" width="${m - 3}" height="${h}" rx="5" fill="${c}"/><rect x="${X + m}" y="${Y}" width="${w - m}" height="${h * .45}" rx="5" fill="${c}"/><rect x="${X + m}" y="${Y + h * .45 + 4}" width="${w - m}" height="${h * .55 - 4}" rx="5" fill="${c}"/>`; }));
  return r + '<path d="M-200 700C0 640 120 730 260 690S480 610 600 630V690C480 680 380 740 260 760S0 720-200 770Z" fill="#b9d9ee"/>'; })();

/* ---------- navigation ---------- */
const DOCK = ['home', 'plan', 'people'];
function show(dir) {
  timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0;
  const [n, arg] = cur(), v = $('#view'), old = !dir && v.firstElementChild, y = old ? old.scrollTop : 0, act = document.activeElement, key = act && act.dataset && [act.dataset.a, act.dataset.v];
  v.innerHTML = V[n](arg); const s = v.firstElementChild; if (dir) s.classList.add(dir); else { s.scrollTop = y; if (key && key[0]) { const e = $$('#view [data-a]').find(x => x.dataset.a === key[0] && x.dataset.v === key[1]); if (e) e.focus({ preventScroll: true }); } }
  $('#sheet').hidden = true; $('#dock').classList.toggle('off', !DOCK.includes(n));
  $('#app').classList.toggle('dark', n === 'call' || n === 'ar');
  const t = { listen: 'listen', ar: 'ar', offers: 'offers', offer: 'offers', saved: 'offers', map: arg ? '' : 'map:', plan: 'plan', people: 'people', chat: 'people', call: 'people' }[n];
  $$('#tour button').forEach(x => x.setAttribute('aria-current', x.dataset.v === t)); $$('#dock button').forEach(x => x.setAttribute('aria-current', x.dataset.v === n));
  if (n === 'ar') startAR(); if (n === 'map') setMap(0); if (n === 'chat') { const m = $('#msgs'); m.scrollTop = m.scrollHeight; }
  if (n === 'call') { let t0; later(() => { t0 = Date.now(); const f = () => { const k = Math.floor((Date.now() - t0) / 1000), e = $('#ct'); if (e) e.textContent = `${Math.floor(k / 60)}:${String(k % 60).padStart(2, '0')}`; later(f, 500); }; f(); }, 1800); }
}
const go = v => { const i = v.indexOf(':'), n = i < 0 ? v : v.slice(0, i), a = i < 0 ? undefined : v.slice(i + 1); if (cur()[0] === n && cur()[1] === a) return show(); if (DOCK.includes(n)) S.stack = [[n]]; else S.stack.push([n, a]); if (S.stack.length > 12) S.stack.splice(1, 1); show('fwd'); };
const back = () => { if (S.stack.length > 1) S.stack.pop(); else S.stack = [['home']]; show('back'); };
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2200); };

/* ---------- AR view ---------- */
function startAR() {
  if (street === undefined) street = makeStreet();
  const el = $('#ar'); if (street) el.prepend(street.el);
  const seen = AR.filter(p => S.filter.includes(offer(p.id).type) && p.m <= S.range);
  $('#tags').innerHTML = seen.map(p => { const o = offer(p.id), k = { food: 'food', shop: 'shop', spa: 'spa' }[o.type]; return p.dot ? b('go', 'offer:' + o.id, 'dot', ic(k), `${o.shop}, ${p.m} metres`) : b('go', 'offer:' + o.id, 'tag', `<span>${o.tab}<i style="font-style:normal">${p.m} m</i></span><b>${o.shop}</b><em>${o.pct}% discount</em>`); }).join('');
  $('#blips').innerHTML = seen.map(p => { const a = p.az * Math.PI / 180, r = 10 + p.m / 250 * 28; return `<circle cx="${Math.sin(a) * r}" cy="${-Math.cos(a) * r}" r="2.800" fill="${{ food: '#ffd23f', shop: '#d58bff', spa: '#7ff0c0' }[offer(p.id).type]}"/>`; }).join('');
  const tags = [...$('#tags').children]; last = performance.now(); let first = true;
  const f = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; const w = el.clientWidth, h = el.clientHeight;
    if (!dragged) { yaw += vx; vx *= .93; if (Math.abs(vx) < .01) vx = 0; }
    const sway = still.matches ? 0 : Math.sin(now / 1900) * .35, Y = (yaw + sway) * Math.PI / 180, F = h / 2 / Math.tan(31 * Math.PI / 180);
    if (street) street.draw(Y, pitch, still.matches ? 0 : dt, w, h);
    seen.forEach((p, i) => { let d = ((p.az - yaw - sway + 540) % 360 + 360) % 360 - 180; const t = tags[i]; if (Math.abs(d) > 40) { t.style.visibility = 'hidden'; return; }
      const a = d * Math.PI / 180, e = p.el * Math.PI / 180, x = w / 2 + Math.tan(a) * F, y = h / 2 - Math.tan(e - pitch) / Math.cos(a) * F, k = p.dot ? 1 : 1.060 - p.m / 700; t.style.visibility = 'visible'; t.style.transform = `translate(${x - (p.dot ? 22 : 75)}px,${y - (p.dot ? 22 : 90)}px) scale(${k})`; });
    $('#blips').setAttribute('transform', `rotate(${-yaw - sway})`);
    first = false; raf = requestAnimationFrame(f); };
  f(last);
  let sx, sy, y0, p0, id = null, px;
  el.onpointerdown = e => { if (e.target.closest('.row,.rnd')) return; id = e.pointerId; sx = px = e.clientX; sy = e.clientY; y0 = yaw; p0 = pitch; vx = 0; el.moved = false; };
  el.onpointermove = e => { if (e.pointerId !== id) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!dragged && Math.hypot(dx, dy) < 6) return; if (!dragged) { dragged = el.moved = true; try { el.setPointerCapture(id); } catch (_) {} $('#drag').style.opacity = 0; }
    yaw = y0 - dx * .13; pitch = Math.max(-.2, Math.min(.42, p0 + dy * .0022)); vx = -(e.clientX - px) * .06; px = e.clientX; };
  el.onpointerup = el.onpointercancel = () => { id = null; dragged = false; };
  el.addEventListener('click', e => { if (el.moved) { el.moved = false; if (!e.target.closest('.row,.rnd')) { e.stopPropagation(); e.preventDefault(); } } }, true);
  el.onkeydown = e => { const k = { ArrowLeft: -6, ArrowRight: 6 }[e.key]; if (k && !e.target.closest('.row')) { yaw += k; e.preventDefault(); } };
}

/* ---------- directions ---------- */
function setMap(t) { const r = $('#rt'), n = r.getTotalLength(), p = r.getPointAtLength(n * t); $('#me').setAttribute('transform', `translate(${p.x} ${p.y})`); const d = $('#done'); d.style.strokeDasharray = `${n * t} ${n * 2}`; d.style.opacity = t ? 1 : 0; }
function walk() {
  const o = offer(cur()[1]), m = o ? o.m : 1100, mins = o ? Math.max(2, Math.round(m / 80)) : 14, dest = o ? o.shop : 'home', T = 9000, t0 = performance.now();
  const steps = [[0, 'up', 'Head north on Station Road'], [.22, 'right', 'Turn right onto Park Lane'], [.44, 'left', 'Turn left onto Lake Street'], [.7, o ? 'left' : 'right', `Turn ${o ? 'left' : 'right'} onto Garden Road`], [.86, o ? 'right' : 'left', 'Almost there']];
  document.querySelector('[data-a=walk]').textContent = 'Walking'; document.querySelector('[data-a=walk]').disabled = true; let k = -1;
  const f = n => { const t = Math.min(1, (n - t0) / T); setMap(t); const j = steps.filter(s => s[0] <= t).length - 1; if (j !== k) { k = j; $('#ti').innerHTML = ic(steps[j][1]); $('#tt').textContent = steps[j][2]; }
    $('#em').textContent = Math.max(1, Math.ceil(mins * (1 - t))) + ' min'; const l = Math.round(m * (1 - t) / 10) * 10; $('#ed').textContent = `${l >= 1000 ? (l / 1000).toFixed(1) + ' km' : l + ' m'} on foot`;
    if (t < 1) raf = requestAnimationFrame(f); else { $('#ti').innerHTML = ic('flag'); $('#tt').textContent = `You have arrived at ${dest}`; $('#em').textContent = 'Arrived'; $('#ed').textContent = ''; const w = $('[data-a=walk]'); w.textContent = 'Done'; w.disabled = false; w.dataset.a = 'back'; } };
  raf = requestAnimationFrame(f);
}

/* ---------- the assistant: matches typed or tapped phrases to actions ---------- */
function understand(t) {
  const s = t.toLowerCase(), has = (...w) => w.some(x => new RegExp('\\b' + x).test(s)), p = PEOPLE.find(p => p.id !== 'home' && s.includes(p.id)), tm = s.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b/);
  let h = tm && +tm[1], m = tm && +(tm[2] || 0); const ok = tm && h < 24 && m < 60; if (ok && tm[3]) h = h % 12 + (tm[3] === 'pm' ? 12 : 0);
  if (has('alarm', 'wake')) { if (!ok) return ['What time should I set the alarm for? Try "Wake me at 6:30 am".']; if (!S.alarms.some(a => a.h === h && a.m === m)) S.alarms.push({ h, m, on: true }); return [`Alarm set for ${fmt(h, m)}.`, 'plan', 'See alarms']; }
  if (has('remind', 'meeting', 'schedule')) { if (!ok) return ['Here is your day.', 'plan', 'See schedule', 1]; if (!tm[3] && h > 0 && h < 8) h += 12; let n = t.replace(tm[0], ' ').replace(/\b(please|remind me|set a|add a|to|about|at|reminder|for)\b/gi, ' ').replace(/\s+/g, ' ').trim() || 'Meeting'; n = n[0].toUpperCase() + n.slice(1); S.meets.push({ t: n, h, m }); return [`I will remind you about "${n}" at ${fmt(h, m)}.`, 'plan', 'See schedule']; }
  if (has('home')) return ['Finding the way home.', 'map:', 'Show route', 1];
  if (has('call', 'phone', 'ring')) return p ? [`Calling ${p.name}.`, 'call:' + p.id, 'Open call', 1] : ['Who should I call? Asha, Rohan or Meera?', 'people', 'See contacts'];
  if (has('message', 'text', 'tell')) return p ? [`Opening your chat with ${p.name}.`, 'chat:' + p.id, 'Open chat', 1] : ['Who is the message for? Asha, Rohan or Meera?', 'people', 'See contacts'];
  if (has('weather', 'rain', 'umbrella')) return ['A thunderstorm is due this afternoon. Take an umbrella.'];
  for (const [r, tab] of [[['shoe', 'sneaker', 'trainer'], 'Shoes'], [['bag', 'watch', 'sunglass', 'accessor'], 'Accessories'], [['cloth', 'shirt', 'tee', 'jacket', 'dress'], 'Clothing'], [['food', 'eat', 'hungry', 'lunch', 'dinner', 'coffee', 'burger', 'biryani', 'restaurant'], 'Food']]) if (has(...r)) { S.tab = tab; S.q = ''; return [`Here are the best offers on ${tab.toLowerCase()} near you.`, 'offers', 'See offers', 1]; }
  if (has('offer', 'deal', 'discount', 'shop')) return ['Here is what is on offer near you.', 'offers', 'See offers', 1];
  if (has('explore', 'around', 'near', 'see', 'look')) return ['Hold up your phone and look around.', 'ar', 'Open AR view', 1];
  if (has('hello', 'hi', 'hey')) return [`${byDay()}! I can find offers, set alarms, call someone or take you home.`];
  return ['I did not catch that. Try "Explore around me" or "Remind me to call the bank at 4 pm".'];
}
function ask(t) {
  timers.forEach(clearTimeout); timers = []; const h = $('#heard'), r = $('#rep'); r.textContent = ''; h.textContent = ''; const w = t.split(' ');
  w.forEach((x, i) => later(() => h.textContent = w.slice(0, i + 1).join(' '), 90 + i * 150));
  later(() => { const [say, to, label, auto] = understand(t); r.textContent = say; if (to) { r.insertAdjacentHTML('beforeend', '<br>' + b('go', to, 'btn', label)); if (auto) later(() => go(to), 1500); } }, 500 + w.length * 150);
}

/* ---------- sheets ---------- */
const SH = {
  filter: () => `<h3>Show places</h3><div class="chips" style="margin-top:14px">${[['food', 'Food'], ['shop', 'Shopping'], ['spa', 'Wellness']].map(([k, n]) => b('filt', k, 'chip' + (S.filter.includes(k) ? ' on' : ''), n, '', `aria-pressed="${S.filter.includes(k)}"`)).join('')}</div><h3>Within</h3><div class="chips" style="margin-top:14px">${[75, 150, 250].map(n => b('range', n, 'chip' + (S.range === n ? ' on' : ''), n + ' m', '', `aria-pressed="${S.range === n}"`)).join('')}</div>${b('close', '', 'btn', 'Show places', '', 'style="width:100%"')}`,
  alarm: () => `<form id="alf"><h3>New alarm</h3><label class="fld">Time<input id="alt" type="time" value="06:30" required></label><div class="two" style="margin-top:20px">${b('close', '', 'btn alt', 'Cancel')}<button class="btn">Set alarm</button></div></form>`,
  meet: () => `<form id="mef"><h3>New meeting</h3><label class="fld">What<input id="met" maxlength="60" placeholder="Coffee with Rohan" required></label><label class="fld">Time<input id="mem" type="time" value="16:00" required></label><div class="two" style="margin-top:20px">${b('close', '', 'btn alt', 'Cancel')}<button class="btn">Add</button></div></form>`
};
const sheet = k => { const e = $('#sheet'); e.hidden = false; e.innerHTML = `<div role="dialog" aria-label="${k}">${SH[k]()}</div>`; const i = e.querySelector('input,button'); if (i) i.focus({ preventScroll: true }); };
const flip = (a, v) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];
const REPLY = { asha: 'Great, see you soon!', rohan: 'Nice, send me the pin', meera: 'Thanks, noted', home: 'Okay, take care' };
function say(id, t) { S.chats[id].push([1, t]); show(); later(() => { S.chats[id].push([0, REPLY[id]]); show(); }, 1500); }

const A = {
  go, back, ask, sheet, like: v => { S.likes = flip(S.likes, v); show(); }, start: () => { S.stack = [['home']]; show('fwd'); },
  tab: v => { S.tab = v; S.q = ''; show(); }, sort: v => { S.sort = +v; show(); }, save: v => { const on = !S.saved.includes(v); S.saved = flip(S.saved, v); show(); toast(on ? 'Saved to your home screen' : 'Removed from saved'); },
  voucher: v => { S.got.push(v); show(); const c = $('.code'); if (c) c.closest('.scr').scrollTo({ top: 999, behavior: still.matches ? 'auto' : 'smooth' }); toast('Voucher ready'); }, walk, tell: () => { S.stack.push(['chat', 'asha']); show('fwd'); say('asha', 'On my way home, 14 minutes away'); },
  sw: v => { S.alarms[v].on = !S.alarms[v].on; show(); }, delA: v => { S.alarms.splice(v, 1); show(); }, delM: v => { S.meets.splice(v, 1); show(); },
  filt: v => { const n = flip(S.filter, v); if (n.length) S.filter = n; sheet('filter'); }, range: v => { S.range = +v; sheet('filter'); }, close: () => { $('#sheet').hidden = true; if (cur()[0] === 'ar') show(); }
};
document.addEventListener('click', e => { if (e.target.id === 'sheet') return A.close(); const t = e.target.closest('[data-a]'); if (!t) return; if (t.closest('#intro')) { $('#intro').classList.remove('open'); $('#about').textContent = 'About'; if (cur()[0] === 'welcome') S.stack = [['home']]; }
  if (t.dataset.a === 'mute') { t.classList.toggle('on'); t.setAttribute('aria-pressed', t.classList.contains('on')); return; } A[t.dataset.a](t.dataset.v); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) A.close(); });
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; $('#list').innerHTML = found(); $$('.tabs button').forEach(x => x.setAttribute('aria-selected', !S.q && x.dataset.v === S.tab)); } });
const hm = v => { const [h, m] = v.split(':').map(Number); return { h, m }; };
document.addEventListener('submit', e => { e.preventDefault(); const id = e.target.id;
  if (id === 'askf') { const i = $('#aski'), t = i.value.trim(); if (t) { i.value = ''; ask(t); } }
  if (id === 'sayf') { const t = $('#sayi').value.trim(); if (t) { say(cur()[1], t); $('#sayi').focus(); } }
  if (id === 'alf') { S.alarms.push({ ...hm($('#alt').value), on: true }); show(); toast('Alarm set'); }
  if (id === 'mef') { S.meets.push({ t: $('#met').value.trim() || 'Meeting', ...hm($('#mem').value) }); show(); toast('Meeting added'); } });
$('#about').onclick = () => { $('#about').textContent = $('#intro').classList.toggle('open') ? 'Close' : 'About'; };
$('#tour').innerHTML = [['listen', 'Say "Hello Bae"'], ['ar', 'Look around in AR'], ['offers', 'Browse offers'], ['map:', 'Get home'], ['plan', 'Alarms and meetings'], ['people', 'Calls and messages']].map(([v, t]) => b('go', v, '', t)).join('');
$('#dock').innerHTML = b('go', 'home', '', ic('home') + 'Home') + b('go', 'ar', '', ic('ar') + 'Explore') + b('go', 'listen', 'mic', ic('mic'), 'Talk to Bae') + b('go', 'plan', '', ic('cal') + 'Plan') + b('go', 'people', '', ic('ppl') + 'People');
const fit = () => { const wide = innerWidth > 640; $('#stage').style.setProperty('--s', wide ? Math.max(.55, Math.min(1, (innerHeight - 40) / 876, (innerWidth * .52) / 422)) : 1); };
const tick = () => { $('#clock').textContent = new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }); };
addEventListener('resize', fit); fit(); tick(); setInterval(tick, 10000);
const hot = window.claude && window.claude.hot, boot = d => { if (d && d.stack) S = { ...fresh(), ...d }; show(); };
if (hot && hot.snapshot) hot.snapshot(() => S);
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
