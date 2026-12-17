/* LISTENING NOW: the Worker behind the About page's Spotify card (owner, 2026-12-17; brief-listening-card.md).
   Read only. It holds the owner's Spotify refresh token, asks Spotify what is playing (or what played last) and
   answers the site with six plain fields. No secret is in this file: every key is set by the owner (SETUP.md).

   GET /          {playing, song, album, year, cover, url, played_at}, or 204 when there is nothing to show
                  (nothing played, a podcast episode, a filtered track (THE FILTER), a private session, or Spotify unreachable)
   GET /login     one-time authorisation, only while the LOGIN variable is "on" (404 otherwise)
   GET /callback  Spotify's redirect: checks the state, checks the account is the owner's, stores the refresh token in KV

   Bindings (wrangler.toml and `wrangler secret put`):
     SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET   secrets, from the owner's Spotify developer app
     SPOTIFY_OWNER_ID                           secret, the owner's Spotify user id; only that account is accepted
     NOW_KV                                     KV namespace holding the refresh token (Spotify may hand back a new
                                                one when it refreshes; the old one then stops working, so it cannot
                                                live in a fixed secret)
     LOGIN                                      variable, "on" only while authorising; "off" otherwise */

const ORIGINS = ['https://www.rockysahoo.space', 'https://rockysahoo.space'];
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/; /* local testing of the site */
const SCOPES = 'user-read-currently-playing user-read-recently-played';
const TTL = 30 * 1000; /* the answer is reused for 30 s */

/* per-isolate memory: the Cache API does nothing on workers.dev, and KV's free tier allows 1,000 writes a day */
let token = null, tokenExp = 0, answer = null, answerAt = 0;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/login' || url.pathname === '/callback') {
      if (env.LOGIN !== 'on') return new Response('Not found', { status: 404 });
      return url.pathname === '/login' ? login(url, env) : callback(req, url, env);
    }
    const origin = req.headers.get('Origin') || '';
    const cors = ORIGINS.includes(origin) || LOCAL.test(origin)
      ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : { 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Max-Age': '86400' } });
    if (req.method !== 'GET' || url.pathname !== '/') return new Response('Not found', { status: 404, headers: cors });

    if (Date.now() - answerAt > TTL) {
      try { answer = await now(env); } catch (e) { answer = null; }
      answerAt = Date.now();
    }
    const head = { ...cors, 'Cache-Control': 'public, max-age=30', 'X-Content-Type-Options': 'nosniff' };
    if (!answer) return new Response(null, { status: 204, headers: head });
    return new Response(JSON.stringify(answer), { headers: { ...head, 'Content-Type': 'application/json; charset=utf-8' } });
  }
};

/* what the card shows: the track playing now, else the most recent one played */
async function now(env) {
  const t = await access(env);
  const h = { Authorization: 'Bearer ' + t };
  const cur = await fetch('https://api.spotify.com/v1/me/player/currently-playing', { headers: h });
  if (cur.status === 200) {
    const d = await cur.json();
    if (d.currently_playing_type === 'episode') return null; /* podcasts are not shown */
    if (d.is_playing && d.item && d.item.type === 'track') return shape(d.item, true, null);
  } else if (cur.status !== 204) throw new Error('currently-playing ' + cur.status);
  /* 204 (nothing playing, or a private session), paused, or not a track: the last track played */
  const rec = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=1', { headers: h });
  if (!rec.ok) throw new Error('recently-played ' + rec.status);
  const r = await rec.json();
  const it = r.items && r.items[0];
  return it && it.track ? shape(it.track, false, it.played_at) : null;
}

/* THE FILTER (owner, 2026-12-17): a track Spotify marks explicit, or whose song, album or artist names carry one of
   20 English words, is never shown; the card then hides (204), as for a podcast. One regex, built once. Names are
   lower-cased and undisguised (f*ck, sh!t, $ex); whole words, so "Sussex" or "classic" pass; ANY stems also match
   inside longer words (motherfucker, bullshit). */
const ANY = ['fuck', 'shit', 'bitch', 'cunt', 'pussy', 'porn', 'nigg', 'whore'];
const WORD = ['sex', 'ass', 'dick', 'cock', 'um', 'cum', 'naked', 'kill', 'murder', 'gun', 'shoot', 'blood'];
const mask = w => w[0] + w.slice(1).split('').map(c => '[' + c + '*]').join(''); /* f*ck */
const BAD = new RegExp('(?:' + ANY.map(mask).join('|') + ')|(?:^|[^a-z*])(?:' + WORD.map(mask).join('|') +
  ')(?:s|es|ed|er|ers|ing|in|y)?(?![a-z*])');
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '@': 'a', '$': 's', '!': 'i' };
function blocked(tr) {
  if (tr.explicit === true) return true;
  let s = (tr.name || '') + ' | ' + ((tr.album && tr.album.name) || '');
  for (const a of tr.artists || []) if (a && a.name) s += ' | ' + a.name;
  return BAD.test(s.toLowerCase().replace(/[013457@$!]/g, c => LEET[c] || c));
}

function shape(tr, playing, playedAt) {
  if (blocked(tr)) return null;
  const al = tr.album || {}, imgs = (al.images || []).slice().sort((a, b) => (a.width || 0) - (b.width || 0));
  /* the smallest cover at least 160 px wide (the card shows 72 px, sharp at 2x), else the largest there is */
  const img = imgs.find(i => (i.width || 0) >= 160) || imgs[imgs.length - 1];
  const url = tr.external_urls && tr.external_urls.spotify;
  if (!tr.name || !img || !url) return null;
  return {
    playing,
    song: tr.name,
    artist: (tr.artists || []).map(a => a && a.name).filter(Boolean).join(', '),
    album: al.name || '',
    year: (al.release_date || '').slice(0, 4),
    cover: img.url,
    url,
    played_at: playedAt
  };
}

/* an access token, refreshed from the stored refresh token when needed */
async function access(env) {
  if (token && Date.now() < tokenExp - 60000) return token;
  const refresh = await env.NOW_KV.get('refresh_token');
  if (!refresh) throw new Error('not authorised');
  const d = await tokenCall(env, { grant_type: 'refresh_token', refresh_token: refresh });
  token = d.access_token; tokenExp = Date.now() + (d.expires_in || 3600) * 1000;
  if (d.refresh_token && d.refresh_token !== refresh) await env.NOW_KV.put('refresh_token', d.refresh_token);
  return token;
}

async function tokenCall(env, body) {
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: 'Basic ' + btoa(env.SPOTIFY_CLIENT_ID + ':' + env.SPOTIFY_CLIENT_SECRET)
    },
    body: new URLSearchParams(body)
  });
  if (!r.ok) throw new Error('token ' + r.status);
  return r.json();
}

/* ONE-TIME AUTHORISATION. The page never shows a token: the callback writes it to KV itself. */
function redirectUri(url) { return url.origin + '/callback'; }

function login(url, env) {
  const state = crypto.randomUUID();
  const q = new URLSearchParams({
    response_type: 'code', client_id: env.SPOTIFY_CLIENT_ID, scope: SCOPES,
    redirect_uri: redirectUri(url), state
  });
  return new Response(null, { status: 302, headers: {
    Location: 'https://accounts.spotify.com/authorize?' + q,
    'Set-Cookie': `now_state=${state}; Path=/callback; Max-Age=600; HttpOnly; Secure; SameSite=Lax`
  } });
}

async function callback(req, url, env) {
  const page = (msg, status) => new Response(`<!doctype html><meta charset="utf-8"><title>Listening card</title><p style="font:16px/1.5 system-ui;max-width:36em;margin:40px auto">${msg}</p>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Set-Cookie': 'now_state=; Path=/callback; Max-Age=0; HttpOnly; Secure; SameSite=Lax' } });
  const m = /(?:^|;\s*)now_state=([\w-]+)/.exec(req.headers.get('Cookie') || '');
  if (!m || url.searchParams.get('state') !== m[1]) return page('The sign-in expired or did not start here. Open /login again.', 400);
  if (url.searchParams.get('error')) return page('Spotify did not authorise the app. Open /login again to retry.', 400);
  const code = url.searchParams.get('code');
  if (!code) return page('No authorisation code came back. Open /login again.', 400);
  let d;
  try { d = await tokenCall(env, { grant_type: 'authorization_code', code, redirect_uri: redirectUri(url) }); }
  catch (e) { return page('Spotify refused the code. Check the client ID, secret and redirect URI, then open /login again.', 502); }
  const me = await fetch('https://api.spotify.com/v1/me', { headers: { Authorization: 'Bearer ' + d.access_token } });
  const id = me.ok ? (await me.json()).id : null;
  if (!id || !env.SPOTIFY_OWNER_ID || id !== env.SPOTIFY_OWNER_ID) return page('This Spotify account is not the one set as SPOTIFY_OWNER_ID. Nothing was saved.', 403);
  await env.NOW_KV.put('refresh_token', d.refresh_token);
  token = d.access_token; tokenExp = Date.now() + (d.expires_in || 3600) * 1000; answerAt = 0;
  return page('Done. The card is connected. Now set LOGIN to "off" and deploy again (step 8 of SETUP.md).', 200);
}
