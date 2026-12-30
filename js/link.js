// How phones reach the big screen when the game runs from a web link. The two find each other through a public meeting point
// (short, encrypted messages under the party code), then talk straight to each other. If that is blocked, a slower relay carries the taps.
const H = location.hostname, Q = new URLSearchParams(location.search);
export const ONLINE = true;
const LET = 'BCDFGHJKLNPQRSTVXZ'; export const newCode = () => [...crypto.getRandomValues(new Uint32Array(5))].map(v => LET[v % 18]).join(''); export const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
const MEET = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
const te = new TextEncoder(), td = new TextDecoder(), rid = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
async function openRoom(code) { // the code gives both the meeting name and the key
  const k = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('sleigh-crew-v1'), iterations: 60000 }, k, 384)), key = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { id: 'sleighcrew1/' + [...b.slice(32)].map(v => v.toString(16).padStart(2, '0')).join(''), async seal(o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(o)))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r; }, async open(u) { try { return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)))); } catch { return null; } } };
}
class Meet { // a very small MQTT client that uses every meeting point it can reach
  constructor(topic, fn) { this.topic = topic; this.fn = fn; this.up = new Set(); this.seen = new Set(); this.dead = false; for (const u of MEET) this.dial(u); }
  str(s) { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  pkt(h, body) { const l = []; let n = body.length; do { let d = n % 128; n = n >> 7; if (n) d |= 128; l.push(d); } while (n); const r = new Uint8Array(1 + l.length + body.length); r[0] = h; r.set(l, 1); r.set(body, 1 + l.length); return r; }
  dial(u) {
    if (this.dead) return; let w; try { w = new WebSocket(u, 'mqtt'); } catch { return; } w.binaryType = 'arraybuffer'; let buf = new Uint8Array(0), ka;
    w.onopen = () => w.send(this.pkt(0x10, [...this.str('MQTT'), 4, 2, 0, 40, ...this.str('pg' + rid())]));
    w.onmessage = e => { const a = new Uint8Array(e.data), b = new Uint8Array(buf.length + a.length); b.set(buf); b.set(a, buf.length); buf = b; for (;;) { if (buf.length < 2) return; let n = 0, m = 1, i = 1; for (;;) { if (i >= buf.length) return; const d = buf[i++]; n += (d & 127) * m; m *= 128; if (!(d & 128)) break; } if (buf.length < i + n) return; const t = buf[0] >> 4, p = buf.slice(i, i + n); buf = buf.slice(i + n); if (t === 2) { w.send(this.pkt(0x82, [0, 1, ...this.str(this.topic), 0])); } if (t === 9) { this.up.add(w); ka = setInterval(() => w.readyState === 1 && w.send(new Uint8Array([0xc0, 0])), 25000); this.onup && this.onup(); } if (t === 3) { const l = p[0] << 8 | p[1]; this.fn(p.slice(2 + l)); } } };
    w.onclose = () => { clearInterval(ka); this.up.delete(w); if (!this.dead) setTimeout(() => this.dial(u), 4000); }; w.onerror = () => {}; (this.all ||= new Set()).add(w);
  }
  pub(topic, bytes) { const t = this.str(topic), b = new Uint8Array(t.length + bytes.length); b.set(t); b.set(bytes, t.length); const p = this.pkt(0x30, b); for (const w of this.up) if (w.readyState === 1 && w.bufferedAmount < 2e5) w.send(p); }
  end() { this.dead = true; for (const w of this.all || []) w.close(); this.up.clear(); }
}
const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 2500); let q; pc.addEventListener('icecandidate', e => { if (!e.candidate) { clearTimeout(t); r(); } else if (/srflx/.test(e.candidate.candidate)) { clearTimeout(q); q = setTimeout(r, 350); } }); });
const once = s => i => { if (!i || s.has(i)) return false; s.add(i); if (s.size > 500) s.delete(s.values().next().value); return true; };

export class HostLink { // stands in for the local server's socket on the big-screen page
  constructor(code) { this.code = code; this.readyState = 0; this.C = new Map(); this.n = 1; this.fresh = once(new Set()); this.go(); this.tick = setInterval(() => this.watch(), 1000); addEventListener('pagehide', () => { for (const k of this.C.values()) k.pc && k.pc.close(); }); }
  async go() { this.room = await openRoom(this.code); this.meet = new Meet(this.room.id + '/h', async b => { const m = await this.room.open(b); if (m && this.fresh(m.i)) this.hear(m); }); this.meet.onup = () => { this.trouble = false; }; this.readyState = 1; this.onopen && this.onopen(); setTimeout(() => { this.trouble = !this.meet.up.size; }, 7000); }
  async tell(cid, m) { m.i = rid(); this.meet.pub(this.room.id + '/c/' + cid, await this.room.seal(m)); }
  up(o) { this.onmessage && this.onmessage({ data: JSON.stringify(o) }); }
  async hear(m) {
    let k = this.C.get(m.cid);
    if (m.k === 'hi') { if (k && k.open && !m.again) return; if (k && !m.relay && k.sdp && Date.now() - k.born < 9000) { this.tell(m.cid, { k: 'offer', sdp: k.sdp }); return; } if (k && !m.relay && !k.sdp && Date.now() - k.born < 4000) return; if (m.relay) { if (k && k.pc) k.pc.close(); if (!k) this.C.set(m.cid, k = { cid: m.cid, c: this.n++ }); k.pc = null; k.relay = true; k.born = k.at = Date.now(); this.tell(m.cid, { k: 'relay' }); this.opened(k); return; } if (this.C.size > 90) return; this.offer(m.cid); }
    if (m.k === 'ans' && k && k.pc && !k.got) { k.got = true; k.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => {}); }
    if (m.k === 'r' && k && k.relay) for (const s of m.d) this.from(k, s);
  }
  async offer(cid) {
    const old = this.C.get(cid); if (old) this.drop(old); const k = { cid, c: this.n++, born: Date.now(), at: Date.now(), seq: 0 }, pc = k.pc = new RTCPeerConnection(ICE); this.C.set(cid, k);
    k.ctl = pc.createDataChannel('ctl'); k.inp = pc.createDataChannel('in', { ordered: false, maxRetransmits: 0 }); 
    k.ctl.onopen = () => this.opened(k); k.ctl.onmessage = k.inp.onmessage = e => this.from(k, e.data); k.ctl.onclose = () => this.drop(k); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') this.drop(k); };
    try { await pc.setLocalDescription(await pc.createOffer()); await gathered(pc); k.sdp = pc.localDescription.sdp; this.tell(cid, { k: 'offer', sdp: k.sdp }); } catch (e) { this.drop(k); }
  }
  opened(k) { if (k.open) return; k.open = true; k.at = Date.now(); this.up({ t: 'open', c: k.c }); this.put(k, '{"t":"tv","on":true}'); }
  from(k, s) { if (!k.open) { if (k.ctl && k.ctl.readyState === 'open') this.opened(k); else return; } k.at = Date.now(); let m; try { m = JSON.parse(s); } catch { return; } if (m.t === 'ping') return this.put(k, JSON.stringify({ t: 'pong', n: m.n })); if (m.q) { if (m.q <= (k.seq || 0)) return; k.seq = m.q; } this.up({ t: 'm', c: k.c, m }); }
  put(k, s) { if (k.relay) { (k.out ||= []).push(s); if (!k.ot) k.ot = setTimeout(() => { k.ot = 0; const d = k.out; k.out = []; this.tell(k.cid, { k: 'r', d }); }, 60); } else if (k.ctl && k.ctl.readyState === 'open') { try { k.ctl.send(s); } catch {} } }
  send(d) {
    if (typeof d !== 'string') { const c = new DataView(d.buffer, d.byteOffset).getUint32(0, true); for (const k of this.C.values()) if (k.c === c && k.pic && k.pic.readyState === 'open' && k.pic.bufferedAmount < 9e4) { try { k.pic.send(d.slice(4)); } catch {} } return; }
    const m = JSON.parse(d); if (m.t === 'to') { for (const k of this.C.values()) if (k.c === m.c) this.put(k, JSON.stringify(m.m)); } else if (m.t === 'all') { const s = JSON.stringify(m.m); for (const k of this.C.values()) if (k.open) this.put(k, s); }
  }
  get bufferedAmount() { return 0; }
  drop(k) { if (this.C.get(k.cid) !== k) return; this.C.delete(k.cid); try { k.pc && k.pc.close(); } catch {} if (k.open) this.up({ t: 'close', c: k.c }); }
  watch() { const n = Date.now(); for (const k of [...this.C.values()]) if (n - k.at > (k.open ? 11000 : 16000)) this.drop(k); }
  close() {}
}

const CID = rid(); let blocked = Q.has('relay') ? 1 : 0; // blocked: how often a straight connection failed on this phone
class NetGuest { // stands in for the phone's socket
  constructor(code) { this.code = code; this.readyState = 0; this.binaryType = 'arraybuffer'; this.cid = CID + rid().slice(0, 4); this.q = 0; this.la = null; this.fresh = once(new Set()); this.go(); }
  st(s) { if (s !== this.s) { this.s = s; this.onstatus && this.onstatus(s); } }
  async go() {
    await 0; this.st('finding'); try { this.room = await openRoom(this.code); } catch { return this.st('nohost'); } if (this.readyState > 1) return; this.meet = new Meet(this.room.id + '/c/' + this.cid, async b => { const m = await this.room.open(b); if (m && this.fresh(m.i)) this.hear(m); });
    this.born = Date.now(); const hi = () => { if (this.readyState || !this.meet.up.size) return; this.say({ k: 'hi', relay: blocked > 0 || !self.RTCPeerConnection || undefined }); }; this.meet.onup = hi; this.loop = setInterval(() => { if (this.readyState) return clearInterval(this.loop); const n = Date.now(); if (!this.off && n - this.born > 9000) this.st('nohost'); if (this.off && n - this.off > 7000) { blocked++; this.close(); return; } if (!this.off) hi(); }, 1300);
  }
  async say(m) { m.i = rid(); m.cid = this.cid; this.meet.pub(this.room.id + '/h', await this.room.seal(m)); }
  async hear(m) {
    if (m.k === 'relay') { this.relay = true; this.ready('slow'); return; } if (m.k === 'r' && this.relay) { for (const s of m.d) this.onmessage && this.onmessage({ data: s }); this.at = Date.now(); return; } if (m.k !== 'offer' || this.pc || this.readyState) return;
    this.off = Date.now(); this.st('connecting'); let pc; try { pc = this.pc = new RTCPeerConnection(ICE); } catch { blocked++; this.close(); return; } pc.ondatachannel = e => { const d = e.channel; if (d.label === 'ctl') { this.ctl = d; const o = () => { blocked = 0; this.ready('open'); }; if (d.readyState === 'open') o(); else d.onopen = o; d.onmessage = e => { this.at = Date.now(); this.onmessage && this.onmessage({ data: e.data }); }; d.onclose = () => this.close(); } if (d.label === 'in') this.inp = d; if (d.label === 'pic') { d.binaryType = 'arraybuffer'; d.onmessage = e => this.onmessage && this.onmessage({ data: e.data }); } };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { if (this.readyState !== 1) blocked++; this.close(); } }; try { await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc); this.say({ k: 'ans', sdp: pc.localDescription.sdp }); } catch { blocked++; this.close(); }
  }
  ready(s) { if (this.readyState) return; this.readyState = 1; this.at = Date.now(); clearInterval(this.loop); this.st(s); this.onopen && this.onopen({}); if (!this.relay) setTimeout(() => this.meet.end(), 1500); }
  send(s) {
    if (this.readyState !== 1) return; const inp = s.startsWith('{"t":"i"');
    if (this.relay) { const L = this.out ||= []; if (inp && L.length && L[L.length - 1].startsWith('{"t":"i"')) L.pop(); L.push(s); if (!this.ot) this.ot = setTimeout(() => { this.ot = 0; const d = this.out; this.out = []; this.say({ k: 'r', d }); }, 40); return; }
    try { if (!inp) { this.ctl.send(s); return; } const m = JSON.parse(s); m.q = ++this.q; s = JSON.stringify(m); const key = !m.x && !m.z || m.a !== this.la; this.la = m.a; if (this.inp && this.inp.readyState === 'open') { this.inp.send(s); if (key) this.ctl.send(s); } else this.ctl.send(s); } catch {} // letting go and pressing attack always arrive, everything else takes the fastest road
  }
  close() { if (this.readyState === 3) return; const was = this.readyState; this.readyState = 3; clearInterval(this.loop); try { this.pc && this.pc.close(); } catch {} this.meet && this.meet.end(); if (was === 1) this.st('lost'); this.onclose && this.onclose({}); }
}

// Plan B: everyone on the same Wi-Fi, phones talk to the little server on the Mac. Used when the page itself was opened from the Mac's own address.
const LAN = /^(\d+\.){3}\d+$/.test(H) && H !== '127.0.0.1';
class LanGuest {
  constructor() { this.readyState = 0; const w = this.w = new WebSocket(`ws://${location.host}/ws?role=phone`); setTimeout(() => this.onstatus && this.onstatus('finding')); w.onopen = () => { this.readyState = 1; this.onstatus && this.onstatus('open'); this.onopen && this.onopen({}); }; w.onmessage = e => this.onmessage && this.onmessage({ data: e.data }); w.onclose = () => { if (this.readyState === 3) return; const was = this.readyState; this.readyState = 3; this.onstatus && this.onstatus(was === 1 ? 'lost' : 'nohost'); this.onclose && this.onclose({}); }; }
  send(s) { if (this.readyState === 1) this.w.send(s); }
  close() { this.w.close(); }
}
export const GuestLink = LAN ? LanGuest : NetGuest;
export class LanHost { // the TV side of plan B: runs next to the internet link, same messages
  constructor() { this.go(); }
  go() { const w = this.w = new WebSocket(`ws://${location.host}/ws?role=tv`); w.onmessage = e => this.onmessage && this.onmessage(e); w.onclose = () => setTimeout(() => this.go(), 1500); w.onerror = () => {}; }
  send(s) { if (this.w.readyState === 1) this.w.send(s); }
}
