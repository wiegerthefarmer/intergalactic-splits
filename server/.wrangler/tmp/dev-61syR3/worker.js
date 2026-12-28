var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
import { DurableObject as DurableObject3 } from "cloudflare:workers";

// board.js
import { DurableObject } from "cloudflare:workers";

// ../game/modes.js
var triangle = /* @__PURE__ */ __name((rows) => rows * (rows + 1) / 2, "triangle");
var modes = [
  { name: "Classic", about: "Ten pins in every frame.", pins: /* @__PURE__ */ __name(() => 10, "pins") },
  { name: "Pin Pile-Up", about: "One more row each frame, from 10 pins up to 91. One throw per frame, and every pin counts one point.", single: true, pins: /* @__PURE__ */ __name((frame) => triangle(frame + 3), "pins") },
  { name: "Mega Rack", about: "105 pins on a giant lane. One throw per frame, and every pin counts one point.", single: true, pins: /* @__PURE__ */ __name(() => triangle(14), "pins") }
];
function scores(fs, mode) {
  let n = 0, all = fs.flat(), idx = 0;
  if (mode.single) return fs.map((f) => f.length ? n += f[0] : "");
  return fs.map((f, i) => {
    const full = mode.pins(i + 1), count = i === 9 ? f.length : f[0] === full || f[0] + f[1] === full ? 3 : 2;
    let a = all.slice(idx, idx + count);
    idx += f.length;
    if (a.length < count || i === 9 && (f.length < 2 || f[0] + f[1] >= full && f.length < 3)) return "";
    n += a.reduce((s, x) => s + x, 0);
    return n;
  });
}
__name(scores, "scores");

// board.js
var hour = 60 * 60 * 1e3;
var shown = 50;
var names = 40;
var text = /* @__PURE__ */ __name((v, max) => typeof v === "string" ? v.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, "").trim().slice(0, max) : "", "text");
function finalScore(frames, mode) {
  if (!Array.isArray(frames) || frames.length !== 10) return null;
  for (const [i, f] of frames.entries()) {
    const full = mode.pins(i + 1), last = i === 9 && !mode.single;
    if (!Array.isArray(f) || !f.length || f.length > (mode.single ? 1 : last ? 3 : 2)) return null;
    let left = full;
    for (const [j, n] of f.entries()) {
      if (!Number.isInteger(n) || n < 0 || n > left) return null;
      left -= n;
      if (!left) {
        if (!last && j < f.length - 1) return null;
        left = full;
      }
    }
    if (!mode.single && !last && f.length === 1 && f[0] !== full) return null;
    if (last && f.length !== (f[0] === full || f[0] + f[1] === full ? 3 : 2)) return null;
  }
  const score = scores(frames, mode)[9];
  return Number.isInteger(score) ? score : null;
}
__name(finalScore, "finalScore");
var Board = class extends DurableObject {
  static {
    __name(this, "Board");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bowlers(device TEXT,id TEXT,mode INTEGER,name TEXT,games INTEGER,sum INTEGER,best INTEGER,PRIMARY KEY(device,id,mode)) WITHOUT ROWID;
     CREATE INDEX IF NOT EXISTS ranks ON bowlers(mode,best DESC);
     CREATE TABLE IF NOT EXISTS seen(device TEXT,game TEXT,PRIMARY KEY(device,game)) WITHOUT ROWID`);
    this.busy = /* @__PURE__ */ new Map();
    this.since = Date.now();
  }
  // Keeps one address from flooding the board.
  allow(from) {
    if (Date.now() - this.since > hour) {
      this.busy.clear();
      this.since = Date.now();
    }
    const n = (this.busy.get(from) ?? 0) + 1;
    this.busy.set(from, n);
    return n <= 120;
  }
  add(device, games, from) {
    if (!this.allow(from)) return false;
    for (const g of games.slice(0, 20)) {
      const index = modes.findIndex((m) => m.name === g?.mode), name = text(g?.name, 12), game = text(g?.id, 80);
      const score = index < 0 || !name || !game ? null : finalScore(g.frames, modes[index]);
      if (score === null) continue;
      const id = name.toLowerCase();
      if (!this.sql.exec("SELECT 1 FROM bowlers WHERE device=? AND id=? LIMIT 1", device, id).toArray().length && this.sql.exec("SELECT COUNT(DISTINCT id) n FROM bowlers WHERE device=?", device).one().n >= names) continue;
      if (this.sql.exec("SELECT 1 FROM seen WHERE device=? AND game=?", device, game).toArray().length) continue;
      this.sql.exec("INSERT INTO seen VALUES(?,?)", device, game);
      this.sql.exec(`INSERT INTO bowlers VALUES(?,?,?,?,1,?,?) ON CONFLICT DO UPDATE SET
       name=excluded.name,games=games+1,sum=sum+excluded.sum,best=max(best,excluded.best)`, device, id, index, name, score, score);
    }
    return true;
  }
  forget(device) {
    this.sql.exec("DELETE FROM bowlers WHERE device=?", device);
  }
  // Two devices now belong to one person, so their lines become one.
  join(from, to) {
    if (from === to) return;
    this.sql.exec(`INSERT INTO bowlers SELECT ?,id,mode,name,games,sum,best FROM bowlers WHERE device=? ON CONFLICT DO UPDATE SET
     games=games+excluded.games,sum=sum+excluded.sum,best=max(best,excluded.best)`, to, from);
    this.sql.exec("INSERT OR IGNORE INTO seen SELECT ?,game FROM seen WHERE device=?", to, from);
    this.sql.exec("DELETE FROM bowlers WHERE device=?", from);
    this.sql.exec("DELETE FROM seen WHERE device=?", from);
  }
  list(device) {
    return modes.map((_, mode) => ({
      ...this.sql.exec("SELECT COUNT(*) bowlers,COALESCE(SUM(games),0) games FROM bowlers WHERE mode=?", mode).one(),
      top: this.sql.exec("SELECT name,games,sum,best,device=? you FROM bowlers WHERE mode=? ORDER BY best DESC,sum*1.0/games DESC,id LIMIT ?", device, mode, shown).toArray()
    }));
  }
};
async function board(request, env, pathname, headers) {
  if (request.method !== "POST" || !["/leaderboard", "/scores", "/scores/forget"].includes(pathname)) return;
  if (pathname === "/scores" && request.headers.get("Origin") !== "https://wiegerthefarmer.github.io") return new Response("Not allowed", { status: 403, headers });
  const body = await request.text();
  let sent;
  try {
    if (body.length < 2e4) sent = JSON.parse(body);
  } catch {
  }
  if (!/^[0-9a-f]{32}$/.test(sent?.key)) return new Response("Bad request", { status: 400, headers });
  const table = env.BOARD.getByName("everyone");
  if (pathname === "/leaderboard") return Response.json(await table.list(sent.key), { headers });
  if (pathname === "/scores/forget") await table.forget(sent.key);
  else if (!Array.isArray(sent.games)) return new Response("Bad request", { status: 400, headers });
  else if (!await table.add(sent.key, sent.games, request.headers.get("CF-Connecting-IP") ?? "")) return new Response("Too many", { status: 429, headers });
  return Response.json(true, { headers });
}
__name(board, "board");

// club.js
import { DurableObject as DurableObject2 } from "cloudflare:workers";

// clean.js
var text2 = /* @__PURE__ */ __name((v, max) => typeof v === "string" ? v.slice(0, max) : "", "text");
var number = /* @__PURE__ */ __name((v, max) => Number.isFinite(v) ? Math.max(-max, Math.min(max, v)) : 0, "number");
var cleanLook = /* @__PURE__ */ __name((look) => Object.fromEntries(Object.entries(look && typeof look === "object" ? look : {}).slice(0, 24).map(([k, v]) => [k.slice(0, 12), text2(v, 20)])), "cleanLook");
var cleanPlayer = /* @__PURE__ */ __name((p) => ({
  name: text2(p?.name, 12) || "Player",
  hand: p?.hand === -1 ? -1 : 1,
  bumpers: p?.bumpers === true,
  granny: p?.granny === true,
  skin: text2(p?.skin, 20),
  look: cleanLook(p?.look)
}), "cleanPlayer");
var cleanAim = /* @__PURE__ */ __name((m) => ({
  offset: number(m.offset, 9),
  aim: number(m.aim, 100),
  spin: number(m.spin, 100),
  wind: number(m.wind, 2),
  granny: m.granny === true,
  bumpers: m.bumpers === true,
  snap: number(m.snap, 1),
  loft: Math.max(0, number(m.loft, 1)),
  whirl: number(m.whirl, 1),
  ...m.pace === void 0 ? {} : { pace: number(m.pace, 30) }
}), "cleanAim");
var cleanThrow = /* @__PURE__ */ __name((m) => ({ ...cleanAim(m), v: number(m.v, 30), wobble: { aim: number(m.wobble?.aim, 10), spin: number(m.wobble?.spin, 20), speed: number(m.wobble?.speed, 2) } }), "cleanThrow");
function cleanRoll(m) {
  const list = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.slice(0, 105) : [], "list");
  return { n: Math.max(0, Math.min(105, Math.round(number(m.n, 105)))), down: list(m.down).map((i) => number(i, 105)), standing: list(m.standing).map((q) => [number(q?.[0], 20), number(q?.[1], 30)]) };
}
__name(cleanRoll, "cleanRoll");

// turns.js
function follow(rolls, players, mode) {
  const frames = players.map(() => [[]]), n = players.length, by = [];
  let current = 0, played = 0, over = false;
  const out = /* @__PURE__ */ __name((p) => players[p].quit !== void 0 && players[p].quit <= played, "out");
  function pass() {
    for (let k = 1; k <= n; k++) {
      const i = (current + k) % n, wraps = current + k >= n;
      if (out(i)) continue;
      if (frames[current].length + (wraps ? 1 : 0) > 10) break;
      if (wraps) frames.forEach((f, j) => {
        if (!out(j)) f.push([]);
      });
      current = i;
      return;
    }
    over = true;
  }
  __name(pass, "pass");
  const skip = /* @__PURE__ */ __name(() => {
    while (!over && out(current)) pass();
  }, "skip");
  skip();
  for (const roll of rolls) {
    if (over) break;
    const card2 = frames[current], f = card2.at(-1), full2 = mode.pins(card2.length);
    f.push(roll.n);
    by.push(current);
    played++;
    if (card2.length < 10 ? mode.single || f.length === 2 || roll.n === full2 : mode.single || f.length === 3 || f.length === 2 && f[0] + f[1] < full2) pass();
    skip();
  }
  let left = mode.pins(frames[current].length);
  const full = left;
  for (const n2 of frames[current].at(-1)) {
    left -= n2;
    if (!left) left = full;
  }
  return { by, frames, current, over, frame: frames[current].length, left };
}
__name(follow, "follow");

// push.js
var utf8 = new TextEncoder();
var encode = /* @__PURE__ */ __name((bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "encode");
var decode = /* @__PURE__ */ __name((text3) => Uint8Array.from(atob(text3.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), "decode");
var join = /* @__PURE__ */ __name((...parts) => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return all;
}, "join");
var curve = { name: "ECDH", namedCurve: "P-256" };
var signer = { name: "ECDSA", namedCurve: "P-256" };
async function makeKeys() {
  const pair = await crypto.subtle.generateKey(signer, true, ["sign", "verify"]);
  return { open: encode(await crypto.subtle.exportKey("raw", pair.publicKey)), secret: await crypto.subtle.exportKey("jwk", pair.privateKey) };
}
__name(makeKeys, "makeKeys");
async function stretch(secret2, salt, info, length) {
  const key = await crypto.subtle.importKey("raw", secret2, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, length * 8));
}
__name(stretch, "stretch");
async function seal(message, { p256dh, auth }) {
  const theirs = decode(p256dh), salt = crypto.getRandomValues(new Uint8Array(16));
  const pair = await crypto.subtle.generateKey(curve, true, ["deriveBits"]);
  const ours = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", theirs, curve, false, []) }, pair.privateKey, 256));
  const secret2 = await stretch(shared, decode(auth), join(utf8.encode("WebPush: info\0"), theirs, ours), 32);
  const key = await stretch(secret2, salt, utf8.encode("Content-Encoding: aes128gcm\0"), 16);
  const iv = await stretch(secret2, salt, utf8.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", key, "AES-GCM", false, ["encrypt"]);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, join(utf8.encode(message), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, ours.length]), ours, body);
}
__name(seal, "seal");
async function sign(origin, keys, home2) {
  const part = /* @__PURE__ */ __name((value) => encode(utf8.encode(JSON.stringify(value))), "part");
  const claim = part({ typ: "JWT", alg: "ES256" }) + "." + part({ aud: origin, exp: Math.floor(Date.now() / 1e3) + 12 * 3600, sub: home2 });
  const key = await crypto.subtle.importKey("jwk", keys.secret, signer, false, ["sign"]);
  return "vapid t=" + claim + "." + encode(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, utf8.encode(claim))) + ", k=" + keys.open;
}
__name(sign, "sign");
function pushHost(endpoint, extra) {
  try {
    const url = new URL(endpoint);
    return extra && url.origin === extra || url.protocol === "https:" && !url.port && /^(fcm\.googleapis\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*notify\.windows\.com)$/.test(url.hostname);
  } catch {
    return false;
  }
}
__name(pushHost, "pushHost");

// club.js
var minute = 60 * 1e3;
var hour2 = 60 * minute;
var day = 24 * hour2;
var home = "https://wiegerthefarmer.github.io/neon-lanes/";
var limits = { friends: 50, games: 20, devices: 8, nudge: 6 * hour2, kick: 3 * day };
var letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var code = /* @__PURE__ */ __name((n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => letters[x % letters.length]).join(""), "code");
var hex = /* @__PURE__ */ __name((bytes) => Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, "0")).join(""), "hex");
var tidy = /* @__PURE__ */ __name((v, max) => text2(typeof v === "string" ? v.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, "").trim() : "", max), "tidy");
var card = /* @__PURE__ */ __name((v) => ({ ...cleanPlayer(v), name: tidy(v?.name, 12) }), "card");
var deny = /* @__PURE__ */ __name((why) => {
  throw Object.assign(Error(why), { refused: true });
}, "deny");
var secret = /* @__PURE__ */ __name((v) => typeof v === "string" && /^[0-9a-f]{32}$/.test(v), "secret");
var Club = class extends DurableObject2 {
  static {
    __name(this, "Club");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,token TEXT UNIQUE,code TEXT UNIQUE,card TEXT,at INTEGER);
     CREATE TABLE IF NOT EXISTS friends(a TEXT,b TEXT,off INTEGER DEFAULT 0,won INTEGER DEFAULT 0,PRIMARY KEY(a,b)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS games(id TEXT PRIMARY KEY,mode INTEGER,theme TEXT,players TEXT,moved INTEGER,nudged INTEGER DEFAULT 0,over INTEGER DEFAULT 0);
     CREATE TABLE IF NOT EXISTS seats(member TEXT,game TEXT,seen INTEGER DEFAULT 0,PRIMARY KEY(member,game)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS rolls(game TEXT,seq INTEGER,n INTEGER,data TEXT,PRIMARY KEY(game,seq)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS parts(member TEXT,device TEXT,data TEXT,PRIMARY KEY(member,device)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS buzzers(endpoint TEXT PRIMARY KEY,member TEXT,device TEXT,keys TEXT);
     CREATE TABLE IF NOT EXISTS moves(code TEXT PRIMARY KEY,secret TEXT,board TEXT,until INTEGER)`);
    this.busy = /* @__PURE__ */ new Map();
    this.since = Date.now();
    ctx.blockConcurrencyWhile(async () => {
      this.keys = await ctx.storage.get("keys");
      if (!this.keys) await ctx.storage.put("keys", this.keys = await makeKeys());
    });
  }
  all(query, ...values) {
    return this.sql.exec(query, ...values).toArray();
  }
  one(query, ...values) {
    return this.all(query, ...values)[0];
  }
  // Keeps one address from flooding the club. Opening cards and guessing codes
  // cost more than looking.
  allow(from, cost) {
    if (Date.now() - this.since > hour2) {
      this.busy.clear();
      this.since = Date.now();
    }
    const n = (this.busy.get(from) ?? 0) + cost;
    this.busy.set(from, n);
    return n <= 3e3;
  }
  async act(m, from) {
    const cost = { enter: 20, peek: 20, add: 20, claim: 150, challenge: 20, nudge: 20 }[m.do] ?? 1;
    if (!this.allow(from, cost)) return { error: "busy" };
    const token = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(m.key)));
    try {
      if (m.do === "peek") return this.peek(m);
      if (m.do === "claim") return this.claim(m, token);
      let me = this.one("SELECT * FROM members WHERE token=?", token);
      if (m.do === "enter") me = this.enter(m, token, me);
      if (!me) return { none: true };
      if (m.do === "game") return this.open(me, m);
      if (m.do === "move") return this.move(m);
      const action = { add: this.add, remove: this.remove, challenge: this.challenge, bowl: this.bowl, quit: this.quit, kick: this.kick, nudge: this.nudge, buzz: this.buzz, part: this.part }[m.do];
      const done = action?.call(this, me, m);
      return { ...this.state(me.id, m.device), ...done };
    } catch (e) {
      if (e.refused) return { error: e.message };
      throw e;
    }
  }
  // Cards.
  enter(m, token, me) {
    const c = card(m.card), at = Math.min(Date.now(), Number.isFinite(m.card?.at) ? m.card.at : 0);
    if (!c.name) deny("name");
    if (!me) {
      me = { id: code(12), token, code: code(8), card: JSON.stringify(c), at };
      this.sql.exec("INSERT INTO members VALUES(?,?,?,?,?)", me.id, token, me.code, me.card, at);
    } else if (at > me.at) {
      this.sql.exec("UPDATE members SET card=?,at=? WHERE id=?", JSON.stringify(c), at, me.id);
    }
    return me;
  }
  face(id) {
    const row = this.one("SELECT card FROM members WHERE id=?", id);
    return row ? JSON.parse(row.card) : { ...card({}), name: "Bowler" };
  }
  peek({ code: code2 }) {
    const row = this.one("SELECT id FROM members WHERE code=?", text2(code2, 8));
    if (!row) deny("code");
    const { name, look } = this.face(row.id);
    return { name, look };
  }
  // A short code hands the card to another device. It works once.
  move({ key, board: board2 }) {
    if (!secret(board2)) deny("bad");
    this.sql.exec("DELETE FROM moves WHERE secret=? OR until<?", key, Date.now());
    const c = code(8);
    this.sql.exec("INSERT INTO moves VALUES(?,?,?,?)", c, key, board2, Date.now() + 15 * minute);
    return { link: c };
  }
  claim(m, token) {
    const row = this.one("SELECT * FROM moves WHERE code=? AND until>?", text2(m.code, 8), Date.now());
    if (!row) deny("code");
    this.sql.exec("DELETE FROM moves WHERE code=?", row.code);
    const old = this.one("SELECT id FROM members WHERE token=?", token);
    if (old && row.secret !== m.key) this.absorb(old.id);
    return { secret: row.secret, board: row.board };
  }
  // Drops the card a device had before it was linked to another one. Its
  // unfinished games are given up, so nobody waits for a card that is gone.
  absorb(id) {
    for (const { game } of this.all("SELECT game FROM seats WHERE member=?", id)) {
      const g = this.read(game);
      if (g && !g.over) this.leave(g, g.players.findIndex((p) => p.id === id));
    }
    for (const [table, column] of [["seats", "member"], ["parts", "member"], ["buzzers", "member"], ["friends", "a"], ["friends", "b"]]) this.sql.exec(`DELETE FROM ${table} WHERE ${column}=?`, id);
    this.sql.exec("UPDATE members SET token=?,code=? WHERE id=?", "gone-" + id, "gone-" + id, id);
  }
  // Each device sends its own share of the games, stats and achievements.
  part(me, { device, part }) {
    const data = JSON.stringify(part);
    if (!data || data.length > 8e3 || !secret(device)) deny("bad");
    if (this.one("SELECT COUNT(*) n FROM parts WHERE member=? AND device<>?", me.id, device).n >= limits.devices) deny("devices");
    this.sql.exec("INSERT OR REPLACE INTO parts VALUES(?,?,?)", me.id, device, data);
  }
  // Friends.
  friend(a, b) {
    return this.one("SELECT * FROM friends WHERE a=? AND b=?", a, b);
  }
  add(me, { code: code2 }) {
    const them = this.one("SELECT * FROM members WHERE code=?", text2(code2, 8));
    if (!them || this.friend(them.id, me.id)?.off) deny("code");
    if (them.id === me.id) deny("self");
    const mine = this.friend(me.id, them.id);
    if (mine && !mine.off) return { added: them.id };
    for (const id of [me.id, them.id]) if (this.one("SELECT COUNT(*) n FROM friends WHERE a=? AND off=0", id).n >= limits.friends) deny("friends");
    for (const [a, b] of [[me.id, them.id], [them.id, me.id]]) this.sql.exec("INSERT INTO friends(a,b) VALUES(?,?) ON CONFLICT DO UPDATE SET off=0", a, b);
    this.tell([them.id], { title: JSON.parse(me.card).name + " is now your friend", body: "Challenge them to a game whenever you like.", tag: "friend-" + me.id });
    return { added: them.id };
  }
  // The other person cannot come back with an old invite.
  remove(me, { id }) {
    if (!this.friend(me.id, id)) return;
    this.sql.exec("UPDATE friends SET off=1 WHERE a=? AND b=?", me.id, id);
    this.sql.exec("DELETE FROM friends WHERE a=? AND b=? AND off=0", id, me.id);
  }
  // Games.
  read(id) {
    const g = this.one("SELECT * FROM games WHERE id=?", text2(id, 20));
    if (!g) return;
    g.players = JSON.parse(g.players);
    g.rolls = this.all("SELECT n FROM rolls WHERE game=? ORDER BY seq", g.id);
    Object.assign(g, { at: follow(g.rolls, g.players, modes[g.mode]), rules: modes[g.mode] });
    return g;
  }
  mine(me, id) {
    const g = this.read(id), p = g ? g.players.findIndex((o) => o.id === me.id) : -1;
    if (p < 0) deny("game");
    return { g, p };
  }
  save(g) {
    this.sql.exec("UPDATE games SET players=?,moved=?,nudged=0,over=? WHERE id=?", JSON.stringify(g.players), Date.now(), g.over, g.id);
  }
  challenge(me, { friends, mode, theme }) {
    const list = [...new Set(Array.isArray(friends) ? friends : [])], index = modes.findIndex((m) => m.name === mode);
    if (!list.length || list.length > 3 || index < 0 || list.some((id2) => {
      const f = this.friend(me.id, id2);
      return !f || f.off;
    })) deny("bad");
    if (this.one("SELECT COUNT(*) n FROM seats JOIN games ON games.id=seats.game WHERE member=? AND over=0", me.id).n >= limits.games) deny("games");
    const id = code(12), players = [me.id, ...list].map((id2) => ({ id: id2 }));
    this.sql.exec("INSERT INTO games(id,mode,theme,players,moved) VALUES(?,?,?,?,?)", id, index, text2(theme, 20), JSON.stringify(players), Date.now());
    for (const p of players) this.sql.exec("INSERT INTO seats(member,game) VALUES(?,?)", p.id, id);
    this.ctx.waitUntil(this.wake());
    return { started: id };
  }
  bowl(me, { game, seq, roll }) {
    const { g, p } = this.mine(me, game);
    if (seq < g.rolls.length) return;
    const { n, down, standing } = cleanRoll(roll ?? {});
    if (g.over || seq !== g.rolls.length || g.at.current !== p || n > g.at.left) deny("turn");
    this.sql.exec("INSERT INTO rolls VALUES(?,?,?,?)", g.id, seq, n, JSON.stringify({ down, standing, t: cleanThrow(roll.t ?? {}) }));
    this.sql.exec("UPDATE rolls SET data=NULL WHERE game=? AND seq<?", g.id, seq - 12);
    g.rolls.push({ n });
    const last = g.at.frames[p].length - 1;
    g.at = follow(g.rolls, g.players, g.rules);
    if (g.at.over) this.finish(g);
    this.save(g);
    if (!g.over && g.at.current !== p) this.turn(g, p, last);
    if (g.over) {
      this.sql.exec("UPDATE seats SET seen=1 WHERE member=? AND game=?", me.id, g.id);
      this.result(g, p);
    }
  }
  name(g, i) {
    return this.face(g.players[i].id).name;
  }
  tag(g) {
    return "game-" + g.id;
  }
  turn(g, p, last) {
    const f = g.at.frames[p][last], full = g.rules.pins(last + 1), who = this.name(g, p), next = g.at.current;
    const sum = f.reduce((s, n) => s + n, 0), shot = f[0] === full ? "a strike" : !g.rules.single && f[0] + f[1] === full ? "a spare" : sum + (sum === 1 ? " pin" : " pins");
    const opening = p === 0 && g.at.frames.every((c, i) => !i || !c[0].length);
    g.players.forEach((o, i) => {
      if (i === p || o.quit !== void 0 || !opening && i !== next) return;
      this.tell([o.id], {
        title: opening ? who + " challenged you to a game" : "Your turn in frame " + g.at.frame,
        body: (opening ? g.rules.name + ". " : "") + who + (opening ? " opened with " : " bowled ") + shot + "." + (opening ? i === next ? " You\u2019re up." : " " + this.name(g, next) + " is up next." : ""),
        tag: this.tag(g),
        game: g.id
      });
    });
  }
  totals(g) {
    return g.at.frames.map((f) => scores(f, g.rules).filter(Number.isInteger).at(-1) ?? 0);
  }
  finish(g) {
    g.over = 1;
    const total = this.totals(g), done = g.players.map((_, i) => Number.isInteger(scores(g.at.frames[i], g.rules)[9]));
    g.players.forEach((a, i) => g.players.forEach((b, j) => {
      if (done[i] && done[j] && total[i] > total[j]) this.sql.exec("UPDATE friends SET won=won+1 WHERE a=? AND b=?", a.id, b.id);
    }));
  }
  result(g, p) {
    const total = this.totals(g);
    g.players.forEach((o, i) => {
      if (i === p || o.quit !== void 0) return;
      const best = Math.max(...total.filter((_, j) => g.players[j].quit === void 0)), winners = total.filter((t, j) => t === best && g.players[j].quit === void 0).length;
      const top = g.players.findIndex((q, j) => q.quit === void 0 && total[j] === best);
      this.tell([o.id], { title: total[i] === best ? winners > 1 ? "It\u2019s a tie" : "You won" : this.name(g, top) + " won", body: "Watch the last frame and see the final scores.", tag: this.tag(g), game: g.id });
    });
  }
  // Someone gives up or is removed. The rest carry on if there are two or more.
  leave(g, p) {
    if (g.over || g.players[p].quit !== void 0) return;
    const before = g.at.current;
    g.players[p].quit = g.rolls.length;
    g.at = follow(g.rolls, g.players, g.rules);
    const here = g.players.filter((o) => o.quit === void 0);
    if (g.at.over) this.finish(g);
    else if (here.length < 2) g.over = 2;
    this.save(g);
    if (!g.rolls.length) return;
    const who = this.name(g, p);
    if (g.over) this.tell(here.map((o) => o.id), { title: who + (g.at.frames[p].flat().length ? " left your game" : " can\u2019t play this one"), body: "Start a new game whenever you like.", tag: this.tag(g) });
    else if (g.at.current !== before) this.tell([g.players[g.at.current].id], { title: "Your turn in frame " + g.at.frame, body: who + " left the game.", tag: this.tag(g), game: g.id });
  }
  quit(me, { game }) {
    const { g, p } = this.mine(me, game);
    if (g.over) {
      this.sql.exec("DELETE FROM seats WHERE member=? AND game=?", me.id, g.id);
      return;
    }
    this.leave(g, p);
    this.sql.exec("UPDATE seats SET seen=1 WHERE member=? AND game=?", me.id, g.id);
  }
  kick(me, { game }) {
    const { g, p } = this.mine(me, game);
    if (g.over || g.at.current === p || g.players[p].quit !== void 0 || Date.now() - g.moved < limits.kick) deny("early");
    this.leave(g, g.at.current);
  }
  nudge(me, { game }) {
    const { g, p } = this.mine(me, game);
    if (g.over || g.at.current === p || g.players[p].quit !== void 0 || Date.now() - Math.max(g.moved, g.nudged) < limits.nudge) deny("early");
    this.sql.exec("UPDATE games SET nudged=? WHERE id=?", Date.now(), g.id);
    this.tell([g.players[g.at.current].id], { title: this.name(g, p) + " is waiting for you", body: "It\u2019s your turn in frame " + g.at.frame + ".", tag: this.tag(g), game: g.id });
  }
  // Everything a phone needs to show the lane as it stands.
  open(me, { game }) {
    const { g, p } = this.mine(me, game);
    if (g.over) this.sql.exec("UPDATE seats SET seen=1 WHERE member=? AND game=?", me.id, g.id);
    const rolls = this.all("SELECT n,data FROM rolls WHERE game=? ORDER BY seq", g.id).map(({ n, data }, i) => ({ p: g.at.by[i], n, ...data ? JSON.parse(data) : {} }));
    return { id: g.id, mode: g.rules.name, theme: g.theme, you: p, over: g.over, players: g.players.map(({ id, quit }) => ({ ...this.face(id), quit })), rolls };
  }
  games(me) {
    const now = Date.now();
    return this.all("SELECT game,seen FROM seats WHERE member=?", me).flatMap(({ game, seen }) => {
      const g = this.read(game), p = g ? g.players.findIndex((o) => o.id === me) : -1;
      if (p < 0 || p && !g.rolls.length || p && g.at.current === 0 && g.at.frame === 1 && !g.over) return [];
      const total = this.totals(g), out = g.players[p].quit !== void 0;
      if (out && seen) return [];
      const turn = g.at.current, wait = now - g.moved;
      return [{
        id: g.id,
        mode: g.rules.name,
        over: g.over,
        frame: g.at.frame,
        turn,
        you: p,
        yours: !g.over && turn === p,
        fresh: g.over === 1 && !seen,
        moved: g.moved,
        started: g.at.frames[p].flat().length > 0,
        nudge: !g.over && turn !== p && now - Math.max(g.moved, g.nudged) >= limits.nudge,
        kick: !g.over && turn !== p && wait >= limits.kick,
        players: g.players.map((o, i) => {
          const { name, look } = this.face(o.id);
          return { name, look, score: total[i], out: o.quit !== void 0 };
        })
      }];
    }).sort((a, b) => b.yours - a.yours || b.fresh - a.fresh || !!a.over - !!b.over || b.moved - a.moved);
  }
  state(id, device) {
    const me = this.one("SELECT * FROM members WHERE id=?", id);
    const friends = this.all("SELECT b,won FROM friends WHERE a=? AND off=0", id).map(({ b, won }) => {
      const { name, look } = this.face(b);
      return { id: b, name, look, won, lost: this.friend(b, id)?.won ?? 0 };
    }).sort((a, b) => a.name.localeCompare(b.name));
    return {
      me: { id, code: me.code, at: me.at, ...JSON.parse(me.card) },
      friends,
      games: this.games(id),
      push: this.keys.open,
      parts: this.all("SELECT data FROM parts WHERE member=? AND device<>?", id, text2(device, 40)).map((r) => JSON.parse(r.data))
    };
  }
  // Notifications.
  buzz(me, { device, sub }) {
    if (!secret(device)) deny("bad");
    this.sql.exec("DELETE FROM buzzers WHERE device=?", device);
    if (!sub) return;
    const { endpoint, keys } = sub;
    if (text2(endpoint, 1e3) !== endpoint || !pushHost(endpoint, this.env.PUSH_TEST) || !/^[\w-]{87}$/.test(keys?.p256dh) || !/^[\w-]{22}$/.test(keys?.auth)) deny("bad");
    this.sql.exec("INSERT OR REPLACE INTO buzzers VALUES(?,?,?,?)", endpoint, me.id, device, JSON.stringify({ p256dh: keys.p256dh, auth: keys.auth }));
  }
  tell(ids, message) {
    for (const id of ids) {
      const waiting = /* @__PURE__ */ __name(() => this.games(id).filter((g) => g.yours || g.fresh).length, "waiting");
      for (const row of this.all("SELECT * FROM buzzers WHERE member=?", id))
        this.ctx.waitUntil(Promise.resolve().then(() => this.send(row, { ...message, waiting: waiting() })).catch(() => {
        }));
    }
  }
  async send({ endpoint, keys }, message) {
    const { origin } = new URL(endpoint), passes = this.passes ??= /* @__PURE__ */ new Map();
    if (!(passes.get(origin)?.until > Date.now())) passes.set(origin, { until: Date.now() + 6 * hour2, pass: await sign(origin, this.keys, home) });
    const reply = await fetch(endpoint, {
      method: "POST",
      body: await seal(JSON.stringify(message), JSON.parse(keys)),
      redirect: "manual",
      headers: { Authorization: passes.get(origin).pass, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(2 * day / 1e3), Urgency: "high", Topic: message.tag.slice(0, 32) }
    });
    if (reply.status === 404 || reply.status === 410) this.sql.exec("DELETE FROM buzzers WHERE endpoint=?", endpoint);
    else if (!reply.ok) console.log("Push refused", origin, reply.status, (await reply.text()).slice(0, 200));
  }
  // Finished games stay for two weeks, abandoned ones for a month.
  async wake() {
    if (!await this.ctx.storage.getAlarm()) await this.ctx.storage.setAlarm(Date.now() + day);
  }
  async alarm() {
    const now = Date.now();
    for (const { id } of this.all("SELECT id FROM games WHERE over>0 AND moved<? OR moved<?", now - 14 * day, now - 30 * day))
      for (const [table, column] of [["games", "id"], ["rolls", "game"], ["seats", "game"]]) this.sql.exec(`DELETE FROM ${table} WHERE ${column}=?`, id);
    this.sql.exec("DELETE FROM moves WHERE until<?", now);
    if (this.one("SELECT 1 FROM games LIMIT 1")) await this.ctx.storage.setAlarm(now + day);
  }
};
async function club(request, env, pathname, headers) {
  if (pathname !== "/club" || request.method !== "POST") return;
  const body = await request.text();
  let sent;
  try {
    if (body.length < 2e4) sent = JSON.parse(body);
  } catch {
  }
  if (!secret(sent?.key)) return new Response("Bad request", { status: 400, headers });
  const reply = await env.CLUB.getByName("everyone").act(sent, request.headers.get("CF-Connecting-IP") ?? "");
  if (reply.secret && secret(sent.board) && request.headers.get("Origin") === new URL(home).origin) await env.BOARD.getByName("everyone").join(sent.board, reply.board);
  return Response.json(reply, { status: reply.error === "busy" ? 429 : 200, headers });
}
__name(club, "club");

// worker.js
var version = 1;
var seats = 4;
var day2 = 24 * 60 * 60 * 1e3;
var letters2 = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var allowed = /* @__PURE__ */ __name((origin) => origin === "https://wiegerthefarmer.github.io" || origin === "null" || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin ?? ""), "allowed");
var makeCode = /* @__PURE__ */ __name(() => Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => letters2[n % letters2.length]).join(""), "makeCode");
var worker_default = {
  async fetch(request, env) {
    const { pathname } = new URL(request.url), origin = request.headers.get("Origin");
    const cors = { "Access-Control-Allow-Origin": allowed(origin) ? origin : "https://wiegerthefarmer.github.io", "Vary": "Origin" };
    if (pathname === "/") return new Response("Neon Lanes rooms", { headers: cors });
    if (!allowed(origin)) return new Response("Not allowed", { status: 403, headers: cors });
    if (pathname === "/rooms" && request.method === "POST") {
      for (let i = 0; i < 5; i++) {
        const code3 = makeCode();
        if (await env.ROOMS.getByName(code3).create()) return Response.json({ code: code3 }, { headers: cors });
      }
      return new Response("Try again", { status: 503, headers: cors });
    }
    const asked = pathname.match(/^\/rooms\/([A-Z2-9]{5})\/peek$/)?.[1];
    if (asked && request.method === "POST") return Response.json(await env.ROOMS.getByName(asked).peek((await request.text()).slice(0, 40)), { headers: cors });
    const code2 = pathname.match(/^\/rooms\/([A-Z2-9]{5})$/)?.[1];
    if (code2 && request.headers.get("Upgrade") === "websocket") return env.ROOMS.getByName(code2).fetch(request);
    const scored = await board(request, env, pathname, cors) ?? await club(request, env, pathname, cors);
    if (scored) return scored;
    return new Response("Not found", { status: 404, headers: cors });
  }
};
var cleanPlayers = /* @__PURE__ */ __name((list) => (Array.isArray(list) ? list : []).slice(0, seats).map(cleanPlayer), "cleanPlayers");
var Room = class extends DurableObject3 {
  static {
    __name(this, "Room");
  }
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => {
      this.room = await ctx.storage.get("room");
    });
  }
  async create() {
    if (this.room) return false;
    this.room = { members: [], game: null, games: 0 };
    await this.save();
    return true;
  }
  // What a member would come back to, or null if there is nothing.
  peek(key) {
    const me = this.room?.members.find((m) => m.key === key);
    if (!me?.players.length) return null;
    const { game } = this.room, online = this.online(), others = this.room.members.filter((m) => m !== me && online.has(m.n) && m.players.length);
    return { playing: !!game && !game.over && game.players.some((p) => p.owner === me.n && p.quit === void 0), others: others.flatMap((m) => m.players.map((p) => p.name)) };
  }
  async save() {
    await this.ctx.storage.put("room", this.room);
    await this.ctx.storage.setAlarm(Date.now() + day2);
  }
  // A day after the last change the room is forgotten.
  async alarm() {
    if (this.ctx.getWebSockets().length) {
      await this.ctx.storage.setAlarm(Date.now() + day2);
      return;
    }
    this.room = void 0;
    await this.ctx.storage.deleteAll();
  }
  fetch() {
    const [client, socket] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(socket);
    if (!this.room) {
      socket.send('{"type":"gone"}');
      socket.close(4004, "gone");
    } else if (this.ctx.getWebSockets().length > 16) {
      socket.send('{"type":"full"}');
      socket.close(4005, "full");
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  seat(ws) {
    return ws.deserializeAttachment()?.n;
  }
  online(except) {
    return new Set(this.ctx.getWebSockets().filter((ws) => ws !== except && ws.readyState === 1).map((ws) => this.seat(ws)).filter((n) => n !== void 0));
  }
  // The first person still here who is playing runs the room.
  boss(online) {
    const here = this.room.members.filter((m) => online.has(m.n));
    return (here.find((m) => m.players.length) ?? here[0])?.n;
  }
  // A phone that went to sleep a moment ago still belongs to the group.
  near(m, online) {
    return online.has(m.n) || m.seen > Date.now() - 3 * 60 * 1e3;
  }
  driver(owner, online, boss) {
    return this.room.game.covered.includes(owner) && !online.has(owner) ? boss : owner;
  }
  // Everyone gets the whole state whenever someone comes, goes or starts.
  announce(except) {
    const online = this.online(except), boss = this.boss(online), { members, game } = this.room;
    const state = {
      type: "room",
      boss,
      members: members.map((m) => ({ n: m.n, players: m.players, online: online.has(m.n), near: this.near(m, online), ready: m.ready })),
      game: game && { id: game.id, mode: game.mode, theme: game.theme, rolls: game.rolls, players: game.players.map((p) => ({ ...p, driver: this.driver(p.owner, online, boss) })) }
    };
    for (const ws of this.ctx.getWebSockets()) {
      const you = this.seat(ws);
      if (ws !== except && you !== void 0) this.post(ws, { ...state, you });
    }
  }
  post(ws, message) {
    try {
      ws.send(typeof message === "string" ? message : JSON.stringify(message));
    } catch {
    }
  }
  relay(from, message) {
    const raw = JSON.stringify(message);
    for (const ws of this.ctx.getWebSockets()) if (ws !== from && this.seat(ws) !== void 0) this.post(ws, raw);
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 12e3 || !this.room) return;
    const second = Math.floor(Date.now() / 1e3);
    if (ws.second !== second) {
      ws.second = second;
      ws.count = 0;
    }
    if (++ws.count > 40) return;
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!m || typeof m !== "object") return;
    const { room } = this;
    if (m.type === "hello") {
      if (m.v !== version) {
        this.post(ws, { type: "old" });
        ws.close(4006, "old");
        return;
      }
      const key = text2(m.key, 40);
      if (key.length < 16) return;
      let member2 = room.members.find((o) => o.key === key);
      if (!member2) {
        if (room.members.length >= 40) {
          this.post(ws, { type: "full" });
          ws.close(4005, "full");
          return;
        }
        member2 = { n: room.members.length, key, players: this.fit(m.players) };
        room.members.push(member2);
      }
      for (const old of this.ctx.getWebSockets()) if (old !== ws && this.seat(old) === member2.n) {
        old.serializeAttachment({});
        old.close(4007, "moved");
      }
      ws.serializeAttachment({ n: member2.n });
      if (room.game) room.game.covered = room.game.covered.filter((n2) => n2 !== member2.n);
      await this.save();
      this.announce();
      return;
    }
    const n = this.seat(ws), member = room.members[n];
    if (!member) return;
    const online = this.online(), boss = this.boss(online), { game } = room;
    if (m.type === "lineup") {
      const players = this.fit(m.players, n);
      if (players.length < (m.players?.length ?? 0)) this.post(ws, { type: "crowded", seats: players.length });
      member.players = players;
      await this.save();
      this.announce();
    } else if (m.type === "start" && n === boss) {
      if (room.game && m.after !== void 0 && m.after !== room.game.id) return;
      const here = room.members.filter((o) => this.near(o, online)).sort((a, b) => online.has(b.n) - online.has(a.n) || a.n - b.n);
      const players = here.flatMap((o) => o.players.map((p) => ({ ...p, owner: o.n }))).slice(0, seats).sort((a, b) => a.owner - b.owner);
      if (!players.length) return;
      room.game = { id: ++room.games, mode: text2(m.mode, 20), theme: text2(m.theme, 20), players, rolls: [], covered: [] };
      await this.save();
      this.announce();
    } else if (m.type === "cover" && n === boss && game) {
      if (online.has(m.owner) || game.covered.includes(m.owner)) return;
      game.covered.push(m.owner);
      await this.save();
      this.announce();
    } else if (m.type === "ready" && game && m.game === game.id) {
      member.ready = game.id;
      game.over = true;
      await this.save();
      this.announce();
    } else if (m.type === "quit" && game && m.game === game.id && game.players[m.p]) {
      const { owner, quit } = game.players[m.p];
      if (quit !== void 0 || owner !== n && (n !== boss || online.has(owner))) return;
      game.players[m.p].quit = game.rolls.length;
      await this.save();
      this.announce();
    } else if (m.type === "leave") {
      member.players = [];
      if (game) {
        for (const p of game.players) if (p.owner === n) p.quit ??= game.rolls.length;
      }
      await this.save();
      ws.serializeAttachment({});
      ws.close(1e3, "left");
      this.announce(ws);
    } else if (game && m.game === game.id && m.seq === game.rolls.length && game.players[m.p] && game.players[m.p].quit === void 0 && this.driver(game.players[m.p].owner, online, boss) === n) {
      const { type, seq, p } = m;
      if (type === "aim" || type === "throw") {
        this.relay(ws, { type, game: game.id, seq, p, ...type === "throw" ? cleanThrow(m) : cleanAim(m) });
        if (type === "throw") Object.assign(game.players[p], { bumpers: m.bumpers === true, granny: m.granny === true });
      } else if (type === "result") {
        const roll = { p, ...cleanRoll(m) };
        const last = game.rolls.at(-1);
        if (last) {
          delete last.down;
          delete last.standing;
        }
        game.rolls.push(roll);
        await this.save();
        this.relay(null, { type, game: game.id, seq, roll });
      }
    }
  }
  // As many of these players as there is still room for.
  fit(players, n) {
    const online = this.online(), taken = this.room.members.filter((o) => o.n !== n && online.has(o.n)).reduce((s, o) => s + o.players.length, 0);
    return cleanPlayers(players).slice(0, Math.max(0, seats - taken));
  }
  webSocketClose(ws) {
    this.gone(ws);
  }
  webSocketError(ws) {
    this.gone(ws);
  }
  async gone(ws) {
    const member = this.room?.members[this.seat(ws)];
    if (!member) return;
    member.seen = Date.now();
    await this.save();
    this.announce(ws);
  }
};

// ../../../../tmp/w/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../../tmp/w/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-4rjHtZ/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../../tmp/w/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-4rjHtZ/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Board,
  Club,
  Room,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
