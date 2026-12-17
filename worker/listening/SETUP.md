# Listening card: setup

You enter every key yourself. Nothing in these steps goes into a repo except the KV namespace id (step 4) and
the Worker's address (step 9), and neither is a secret.

You need:
- **Spotify Premium** on the account whose listening the card shows. Since March 2026, Spotify's free developer
  apps stop working if the owner isn't on Premium.
- A free Cloudflare account. If you don't have one, sign up at <https://dash.cloudflare.com/sign-up> with an email
  and password (no domain or card needed), then confirm the email it sends. The Worker gets a free
  `*.workers.dev` address; nothing about rockysahoo.space or its DNS changes.
- Node.js, for `npx wrangler`. Run every command from this folder, `worker/listening/`.

## 1. Create the Spotify app

1. Go to <https://developer.spotify.com/dashboard>, sign in with your Spotify account, and choose **Create app**.
2. Name: anything, for example *Rocky listening card*. Description: anything.
3. Redirect URI: leave it for now. You add it in step 5, once you know the Worker's address.
4. APIs used: tick **Web API** only.
5. Save, then open **Settings**. Keep this tab open: you need the **Client ID** and **Client secret** in step 4.

The app stays in development mode. That's enough: it reads only your own account.

## 2. Find your Spotify user id

On <https://www.spotify.com/account/profile/>, your **Username** is your Spotify user id (a short string of
letters and digits). The Worker accepts only this account.

## 3. Sign in to Cloudflare from the terminal

```bash
npx wrangler login
```

A browser window opens. Approve it there.

## 4. Create the token store and set the secrets

```bash
npx wrangler kv namespace create NOW_KV
```

It prints an `id`. Paste it into `wrangler.toml`, replacing `PASTE_KV_NAMESPACE_ID`.

Then set the three secrets. Each command asks you to paste the value; it never appears on screen or in a file:

```bash
npx wrangler secret put SPOTIFY_CLIENT_ID
```

```bash
npx wrangler secret put SPOTIFY_CLIENT_SECRET
```

```bash
npx wrangler secret put SPOTIFY_OWNER_ID
```

(If wrangler offers to create the Worker first, say yes.)

## 5. Deploy, then register the redirect URI

```bash
npx wrangler deploy
```

It prints the Worker's address, like `https://rocky-listening.<your-subdomain>.workers.dev`.

In the Spotify app's **Settings → Edit → Redirect URIs**, add that address followed by `/callback`, for example
`https://rocky-listening.<your-subdomain>.workers.dev/callback`, and save.

## 6. Turn on the one-time sign-in

In `wrangler.toml`, change `LOGIN = "off"` to `LOGIN = "on"`, then deploy again:

```bash
npx wrangler deploy
```

## 7. Authorise once

Open `https://rocky-listening.<your-subdomain>.workers.dev/login` in your browser. Spotify asks you to allow the
app to see what you're playing and what you played recently. Allow it. The page then says **Done**.

The Worker saves its token straight into the KV store. You never see or copy it.

## 8. Turn the sign-in off again

Set `LOGIN = "off"` in `wrangler.toml` and deploy:

```bash
npx wrangler deploy
```

`/login` and `/callback` now answer 404.

Check it works: open the Worker's address. Play something on Spotify; within about 30 seconds you should see a
short JSON answer with `"playing":true`. With nothing ever played, it answers with an empty page (204).

## 9. Point the site at the Worker

Done on 2026-12-17: `NOW_SRC` in `assets/vf/app.js` is `https://rocky-listening.rockysahoo.workers.dev/`. The card
sits on the Landing: on phones in the middle of the room between the logo marquee and View Projects, on wider screens
under View Projects. If `NOW_SRC` is emptied, the card stays hidden and the site makes no request to the Worker.

## Later

- **Every 6 months.** Spotify ends an authorisation 180 days after you give it, and the card quietly disappears.
  Repeat steps 6 to 8.
- **To disconnect.** Remove the app at <https://www.spotify.com/account/apps/>. The card hides itself.
- **To change the domains it answers.** The `ORIGINS` list at the top of `worker.js` holds them. It also answers
  `localhost` and `127.0.0.1`, for testing.
