// The phone: type your name, pick a character, join, then big buttons.
import { ANIMALS, WORDS, SKINS, CREWS, BIT, JOB, icon, cleanName } from './data.js?v=81ae99d3';
import { GuestLink, cleanCode } from './link.js?v=81ae99d3';

const $ = s => document.querySelector(s), app = $('#app'), nm = $('#nm'), now = () => performance.now(), store = { get: k => { try { return JSON.parse(localStorage['sleigh.' + k] ?? 'null'); } catch { return null; } }, set: (k, v) => { try { localStorage['sleigh.' + k] = JSON.stringify(v); } catch {} } };
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const LAN = /^(\d+\.){3}\d+$/.test(location.hostname) && location.hostname !== '127.0.0.1';
const code = cleanCode(location.hash.slice(1) || new URLSearchParams(location.search).get('code') || '');
const me = store.get('me') || { animal: ANIMALS[Math.floor(Math.random() * 12)], skin: 1 + Math.floor(Math.random() * 3), word: Math.floor(Math.random() * WORDS.length) };
me.name = cleanName(me.name); let naming = !me.name; const typed = () => { try { return cleanName(JSON.parse(localStorage.partypad).name); } catch { return ''; } }; // already typed it in the team game? then it is filled in here
let token = store.get('token'); if (!token) store.set('token', token = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''));
const pic = (a, k) => `./img/${a}-${k}.webp`, esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const ARROW = '<svg viewBox="0 0 100 100"><path d="M50 8 90 52H67v36a6 6 0 0 1-6 6H39a6 6 0 0 1-6-6V52H10z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>', TURBO = '<svg viewBox="0 0 100 100"><path d="M60 6 18 56h26l-8 38 46-54H54z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>';
const glyph = j => `<span class="gl g-${j}">${j === 't' ? TURBO : ARROW}</span>`;
const HINT = { l: 'Hold to go left', r: 'Hold to go right', u: 'Hold to go up', d: 'Hold to go down', t: 'Tap for a speed boost' };

// ---------- always sideways ----------
const box = $('#stage'), droid = /Android/i.test(navigator.userAgent);
function frame() { const w = innerWidth, h = innerHeight, up = h > w, W = Math.max(w, h), H = Math.min(w, h), st = document.documentElement.style; st.setProperty('--W', W + 'px'); st.setProperty('--H', H + 'px'); st.setProperty('--u', Math.min(H / 88, W / 178) + 'px'); box.classList.toggle('up', up); }
const settle = () => { frame(); setTimeout(frame, 120); setTimeout(() => { frame(); fit(); }, 450); }; addEventListener('resize', settle); addEventListener('orientationchange', settle); frame();
/** Android can also hide the browser bars and hold the phone sideways. iPhones can't, so there the page itself is turned */
function big() { if (!droid || document.fullscreenElement) return; try { document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); } catch {} }

// ---------- connection ----------
let ws = null, up = false, want = store.get('in') === code + location.host && !!code && !naming, st = null, last = 0, tries = 0, full = false;
const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const join = () => send({ t: 'join', token, animal: me.animal, skin: me.skin, word: me.word, name: me.name });
function dial() {
  if (ws) return; if (!LAN && code.length !== 5) return; const w = ws = new GuestLink(code); last = now();
  w.onopen = () => { if (ws !== w) return; up = true; tries = 0; last = now(); send({ t: 'hi' }); if (want) join(); lost(); };
  w.onmessage = e => { if (ws !== w) return; last = now(); let m; try { m = JSON.parse(e.data); } catch { return; } hear(m); };
  w.onclose = () => { if (ws !== w) return; ws = null; up = false; bits = 0; tries++; lost(); setTimeout(dial, Math.min(2500, 500 + tries * 300)); };
  w.onstatus = s => { if (ws === w) lost(s); };
}
function redial() { const w = ws; ws = null; up = false; if (w) { w.onclose = null; w.close(); } dial(); }
setInterval(() => { if (up) { if (want && !st && !full) join(); send({ t: 'ping', n: 1 }); if (now() - last > 5000) redial(); } }, 1500);
/** the little "finding the TV" screen. Shown only after a moment, so a quick blip is never noticed */
let lostT = 0;
function lost(s) {
  const bad = !up; clearTimeout(lostT); if (!bad) { $('#lost').classList.remove('on'); return; }
  lostT = setTimeout(() => { if (up) return; $('#lost p').textContent = !LAN && code.length !== 5 ? 'Scan the code on the TV to join' : tries > 3 ? 'Can’t find the TV. Check your internet, then scan the code again.' : 'Finding the TV'; $('#lost').classList.toggle('stuck', tries > 3 || (!LAN && code.length !== 5)); $('#lost').classList.add('on'); }, want ? 900 : 2500);
}

function hear(m) {
  if (m.t === 's') { const old = st; st = m; full = false; if (old && m.btn && old.btn && m.btn !== old.btn && m.crew != null && old.crew === m.crew) swapped = now(); draw(); }
  else if (m.t === 'buzz') { if (m.k === 'ok') buzz(30); else if (m.k === 'swap') buzz([60, 50, 60]); else buzz([90]); }
  else if (m.t === 'full') { full = true; want = false; draw(); }
}

// ---------- buttons you hold ----------
let bits = 0, swapped = -1e9; const held = new Map(); // finger -> button
function press() { let b = 0; for (const e of held.values()) if (e.isConnected) b |= BIT[e.dataset.j]; app.querySelectorAll('[data-j]').forEach(e => e.classList.toggle('on', !!(b & BIT[e.dataset.j]))); if (b === bits) return; if (b & ~bits) buzz(12); bits = b; send({ t: 'i', b }); }
setInterval(() => { if (bits) send({ t: 'i', b: bits }); }, 280); // keep saying it, so one lost message never matters
const under = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-j]'); return t && app.contains(t) ? t : null; };
document.addEventListener('pointerdown', e => { awake(); if (st?.nap) send({ t: 'i', b: 0 }); const b = under(e); if (b) { held.set(e.pointerId, b); press(); } });
document.addEventListener('pointermove', e => { if (!held.has(e.pointerId)) return; const b = under(e); if (b && b !== held.get(e.pointerId)) { held.set(e.pointerId, b); press(); } }); // slide from one arrow to another
const lift = e => { if (held.delete(e.pointerId)) press(); }; document.addEventListener('pointerup', lift); document.addEventListener('pointercancel', lift);
document.addEventListener('touchend', e => { if (!e.touches.length && held.size) setTimeout(() => { held.clear(); press(); }, 60); }, { passive: true });
const drop = () => { held.clear(); press(); }; addEventListener('blur', drop); addEventListener('pagehide', drop);
document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); send({ t: 'away', v: 1 }); } else { awake(); if (up && now() - last < 4000) send({ t: 'away', v: 0 }); else redial(); } });
addEventListener('pageshow', e => { if (e.persisted) redial(); }); addEventListener('online', () => { if (!up) redial(); });
let wl = null; async function awake() { try { if (navigator.wakeLock && !document.hidden && (!wl || wl.released)) wl = await navigator.wakeLock.request('screen'); } catch {} }
for (const k of ['contextmenu', 'gesturestart', 'gesturechange', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(k, e => { if (e.target !== nm) e.preventDefault(); });
document.addEventListener('touchmove', e => { if (e.cancelable && !e.target.closest?.('.pick')) e.preventDefault(); }, { passive: false });
document.addEventListener('touchstart', e => { if (e.target.closest?.('[data-j]')) e.preventDefault(); }, { passive: false }); // no magnifier, no text selection

// ---------- your name: the one screen that is not sideways, because the keyboard isn't ----------
nm.value = me.name || typed();
function ask() { naming = true; nm.value = me.name; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); draw(); nm.focus(); nm.setSelectionRange(99, 99); }
$('#ask').addEventListener('submit', e => { e.preventDefault(); const n = cleanName(nm.value); if (!n) { nm.value = ''; nm.classList.remove('nope'); void nm.offsetWidth; nm.classList.add('nope'); nm.focus(); return; } buzz(10); me.name = n; store.set('me', me); naming = false; nm.blur(); draw(); scrollTo(0, 0); settle(); });
$('#ask').addEventListener('click', e => { if (!e.target.closest('button') && e.target !== nm) nm.focus(); });

// ---------- taps ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; buzz(10);
  if (a === 'animal') { me.animal = b.dataset.v; store.set('me', me); draw(); } else if (a === 'skin') { me.skin = +b.dataset.v; store.set('me', me); draw(); }
  else if (a === 'name') ask();
  else if (a === 'join') { want = true; big(); store.set('in', code + location.host); awake(); if (up) join(); else { lost(); draw(); } }
  else if (a === 'find') send({ t: 'find' }); else if (a === 'ok') { send({ t: 'ok' }); b.disabled = true; b.textContent = 'Waiting for the others'; } else if (a === 'back') send({ t: 'i', b: 0 }); else if (a === 'change') { send({ t: 'leave' }); want = false; store.set('in', ''); st = null; draw(); } else if (a === 'retry') { tries = 0; redial(); lost(); }
});

// ---------- screens ----------
let sig = '';
function show(key, html) { if (key === sig) return false; sig = key; app.className = key.split('|')[0]; app.innerHTML = html; press(); return true; }
const strip = s => `<header class="${s.crew != null ? 'c' + s.crew : ''}">${s.crew != null ? `<i>${icon(s.crew)}</i><b>${CREWS[s.crew].name} sleigh</b>` : `<img src="${pic(s.animal, s.skin)}"><b>${esc(s.name)}</b>`}<p class="line" id="goal"></p><em id="sc"></em><button data-act="find">Where ${s.crew != null ? 'are we' : 'am I'}?</button></header>`;
const pad = btn => `<main class="pad p-${btn.length > 2 ? 'four' : btn}">${[...btn].map(j => `<div class="key k-${j}" data-j="${j}">${glyph(j)}<span class="tx"><b>${JOB[j]}</b>${btn.length < 3 ? `<small>${HINT[j]}</small>` : ''}</span></div>`).join('')}</main>`;
const text = (id, v) => { const e = $(id); if (e && e.textContent !== String(v)) { e.textContent = v; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); } };

/** a long name gets smaller letters instead of being cut off */
function fit() { const e = $('.who h2'); if (!e) return; e.style.fontSize = ''; const k = e.clientWidth / e.scrollWidth; if (k < 1) e.style.fontSize = `calc(var(--u)*${(7 * k * .97).toFixed(2)})`; }

function draw() {
  const s = want ? st : null; $('#ask').classList.toggle('on', naming && (LAN || code.length === 5)); $('#paused').classList.toggle('on', !!s?.paused);
  if (!s || !s.id) {
    show(['join', me.animal, me.skin, me.name, want, full].join('|'), `<div class="who"><img src="${pic(me.animal, me.skin)}"><div><small>You are</small><h2>${esc(me.name)}</h2><button class="soft" data-act="name">Change name</button></div></div>
      <div class="pick">${ANIMALS.map(a => `<button data-act="animal" data-v="${a}" class="${a === me.animal ? 'on' : ''}"><img src="${pic(a, me.skin)}" alt="${a}"></button>`).join('')}</div>
      <div class="skins">${SKINS.map((c, i) => `<button data-act="skin" data-v="${i}" class="${i === me.skin ? 'on' : ''}" style="background:${c}" aria-label="skin ${i + 1}"></button>`).join('')}</div>
      <button class="go" data-act="join" ${want ? 'disabled' : ''}>${full ? 'The sky is full, try again' : want ? 'Joining' : 'Let’s fly!'}</button>`); fit(); return;
  }
  const c = s.crew != null ? 'c' + s.crew : '';
  if (s.ph === 'lobby') { show('play lobby|' + s.id + s.name + s.animal + s.skin, strip(s).replace('</header>', '<button data-act="change">Change look</button></header>') + pad('lrud')); text('#goal', 'You’re in! Fly around'); return; }
  if (s.crew == null) { show('note|wait', `<div class="big"><img src="${pic(s.animal, s.skin)}"><div class="tx"><h1 class="t">Almost there</h1><p>Look at the TV</p></div></div>`); return; }
  if (s.ph === 'crews') {
    show('crew ' + c + '|' + JSON.stringify(s.mates.map(m => m.n + m.off)), `<div class="flag"><i>${icon(s.crew)}</i><small>You’re on the</small><h1>${CREWS[s.crew].name} sleigh</h1><p>Find everyone with this color and stand together</p></div><div class="mates">${s.mates.map(m => `<div class="${m.me ? 'me' : ''}"><img src="${pic(m.a, m.k)}"><b>${esc(m.n)}</b>${m.me ? '<em>you</em>' : ''}</div>`).join('')}</div>`); return;
  }
  if ((s.ph === 'intro' || s.ph === 'play') && s.nap) { show(`note ${c}|nap`, `<div class="big" data-act="back"><i>${icon(s.crew)}</i><div class="tx"><small>Still there?</small><h1 class="t">Tap to hop back in</h1><p>Your crew is steering for you</p></div></div>`); return; }
  if (s.read && s.btn) { // reading time: my button, what to do, and Got it!
    const jobs = [...s.btn].map(j => JOB[j]).join(' + '); show(`note ${c}|read${s.ph}${s.goal || ''}${s.btn}${s.got ? 1 : 0}`, `<div class="big"><div class="mine${s.btn.length > 2 ? ' many' : ''}">${[...s.btn].map(j => `<i>${glyph(j)}</i>`).join('')}</div><div class="tx"><small>${s.goal ? esc(s.title) : 'Your button is'}</small><h1 class="t">${s.goal ? esc(s.goal) : jobs}</h1><p>${s.goal ? 'Your button is ' + jobs : 'Watch the TV to see how to play'}</p></div></div><button class="go got" data-act="ok" ${s.got ? 'disabled' : ''}>${s.got ? 'Waiting for the others' : 'Got it!'}</button>`); return; }
  if ((s.ph === 'intro' || s.ph === 'play' || s.ph === 'teach') && s.btn) {
    const names = s.mates.filter(m => !m.me && m.j).map(m => `<span>${[...m.j].map(glyph).join('')}<u>${esc(m.n)}</u></span>`).join('');
    const fresh = show(`play ${c}|${s.btn}|${names}`, strip(s) + pad(s.btn) + `<footer>${names || '<span>You steer everything!</span>'}</footer>`);
    if (fresh && now() - swapped < 1500) { const e = document.createElement('div'); e.className = 'swap'; e.innerHTML = `<div>${[...s.btn].map(glyph).join('')}</div><span><b>New button!</b><p>${s.btn.length > 2 ? 'All four' : [...s.btn].map(j => JOB[j]).join(' + ')}</p></span>`; app.append(e); setTimeout(() => e.remove(), 1700); }
    const mine = s.ph === 'teach' && s.call && s.btn.includes(s.call) && !s.did, line = s.ph === 'teach' ? s.ok ? 'You’re ready!' : mine ? (s.call === 't' ? 'Your turn! Tap it now' : 'Your turn! Hold it now') : s.call && s.btn.includes(s.call) ? 'Nice!' : 'Wait for the TV to call you' : s.goal || '';
    if ($('#goal') && $('#goal').textContent !== line) $('#goal').textContent = line; $('#goal')?.classList.toggle('now', mine); app.querySelectorAll('.key').forEach(e => e.classList.toggle('call', mine && e.dataset.j === s.call));
    text('#sc', s.ph === 'play' ? s.score : ''); app.querySelectorAll('.k-t').forEach(e => { e.classList.toggle('wait', s.ready === false); }); return;
  }
  const nth = n => n + (['', 'st', 'nd', 'rd'][n] || 'th');
  if (s.ph === 'result') { show(`note ${c}|r` + s.pts, `<div class="big"><i>${icon(s.crew)}</i><div class="tx"><small>${s.first ? 'You won this round!' : CREWS[s.crew].name + ' sleigh'}</small><h1>+${s.got}</h1><p>${s.pts} points. You are ${nth(s.place)} of ${s.of}</p></div></div>`); return; }
  if (s.ph === 'end') { show(`note ${c}|e`, `<div class="big"><i>${icon(s.crew)}</i><div class="tx"><small>${s.place === 1 ? 'You won!' : CREWS[s.crew].name + ' sleigh'}</small><h1 class="t">${esc(s.award || '')}</h1><p>${s.pts} points, ${nth(s.place)} place</p></div></div>`); return; }
  show('note|look', `<div class="big"><h1 class="t">Look at the TV</h1></div>`);
}
for (const a of ANIMALS) new Image().src = pic(a, me.skin);
draw(); lost(); dial();
