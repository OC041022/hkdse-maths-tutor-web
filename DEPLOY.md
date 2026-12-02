# Deploying this fork to Vercel

This repository is a fork of
[`langgenius/webapp-conversation`](https://github.com/langgenius/webapp-conversation),
the standalone web client for a Dify chat app. It is the front end for the
HKDSE Mathematics (Core) tutor; the workflow itself lives in Dify Cloud.

## What this fork changes

| File | Change |
|---|---|
| `config/index.ts` | Real app name and description ("HKDSE Maths Tutor"); hides the `answer_key` start variable from the student form so nobody sees a field labelled "Answer key (testing only)". |
| `app/components/base/brand-mark.tsx` | Gold `∑` tile used in the header, sidebar and hero — CSS only, no image asset. |
| `app/components/base/streamdown-markdown.tsx` | Turns on **inline KaTeX**. Upstream ships `remark-math` with `singleDollarTextMath: false`, so `$x^2$` was printed as literal dollars. Passing `remark-math` again with the option enabled makes `$…$` and `$$…$$` both typeset. |
| `app/styles/globals.css` | Dark base (`#0b0b0d`), dark scrollbars, KaTeX sizing, scrollable display equations, long-string wrapping. |
| `app/components/header.tsx`, `sidebar/index.tsx` | Dark shell; sidebar gains the app identity, a bordered "New chat" button, a `CHATS` list with gold active state, and a connection status line. |
| `app/components/welcome/*` | Centred hero (logo, title, description), four quick-action chips (solve / topic / hint / explain) that start a chat with a sentence opener in the composer, and the bilingual "How to use" panel. |
| `app/components/chat/*` | Dark answer cards with the brand avatar, right-aligned question bubbles, and a rounded composer with a gold send button and keyboard hint. |
| `app/api/utils/common.ts`, `app/api/messages/route.ts`, `app/api/chat-messages/route.ts` | Keeps the student's Dify identity across browser restarts. The `session_id` cookie now carries `Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax` (`Secure` in production), is set on the message route too, and a stale conversation id returns an empty transcript instead of a 500. See "Where chat history lives" below. |
| `app/components/index.tsx` | If `localStorage` remembers a conversation that the fetched list does not show, the transcript is fetched directly and adopted; only then does it fall back to a new chat. |
| `i18n/server.ts` | Falls back to the default locale when `Accept-Language` is missing or malformed, instead of answering 500. |
| `package.json` | Pins `packageManager: pnpm@10.34.9` (pnpm 12 rejects this repo) and whitelists the three packages that need install scripts. |
| `pnpm-lock.yaml` | Regenerated. Upstream's lockfile was stale (`eslint-config-next` mismatch), which makes `--frozen-lockfile` installs fail. |

Nothing about the Dify workflow, the verifier, or the prompts is in this
repository.

## Before you start

You need the **Web API key** for the Dify app:

1. Open the app in Dify Cloud.
2. Left sidebar → **API Access**.
3. Copy the key under **API Key** (it starts with `app-`).

Keep it somewhere temporary; you will paste it into Vercel, not into this repo.

## Step 1 — Fork on GitHub

Open <https://github.com/langgenius/webapp-conversation> and click **Fork**.
Name it something like `hkdse-maths-tutor-web`. Leave "Copy the `main` branch"
selected.

You now have `https://github.com/<your-username>/hkdse-maths-tutor-web`.

## Step 2 — Push this modified copy

The changes are already committed on a branch in this local clone. Point it at
your fork and push:

```powershell
cd C:\Users\mypc\webapp-conversation

git remote rename origin upstream
git remote add origin https://github.com/<your-username>/hkdse-maths-tutor-web.git

git push -u origin ui/maths-tutor
```

Then, on GitHub, either:

- open the branch and click **Contribute → Open pull request** into `main`, and
  merge it, or
- make `ui/maths-tutor` the default branch under **Settings → Branches**.

Vercel will deploy whatever branch you import, so either is fine.

> If `git push` asks for a password, GitHub wants a **personal access token**,
> not your account password: **Settings → Developer settings → Personal access
> tokens → Tokens (classic) → Generate new token**, scope `repo`. Paste the
> token when Git asks for the password.

## Step 3 — Import into Vercel

1. Go to <https://vercel.com/new>.
2. **Import Git Repository** → choose your fork.
3. Framework preset: **Next.js** (detected automatically).
4. Do **not** change the build settings. Vercel reads `packageManager` from
   `package.json` and installs with pnpm 10.34.9.
5. Open **Environment Variables** and add the three below **before** clicking
   Deploy.

## Step 4 — Environment variables

| Name | Value |
|---|---|
| `NEXT_PUBLIC_APP_ID` | `278a8b5c-88c4-4e3a-8bda-f513b17682c1` |
| `NEXT_PUBLIC_APP_KEY` | the `app-…` Web API key from Dify → API Access |
| `NEXT_PUBLIC_API_URL` | `https://api.dify.ai/v1` |

No quotes, no trailing spaces. Apply each to **Production**, **Preview** and
**Development** unless you only care about production.

Click **Deploy**. The first build takes 2–4 minutes.

## Step 5 — Check the deployment

1. Open the `*.vercel.app` URL.
2. The welcome screen should show the app title, the "How to use / 使用說明"
   panel, and a start button.
3. Start a chat and send `Solve x^2 - 5x + 6 = 0`.
4. You should see numbered steps, typeset mathematics (a real fraction, not
   `\frac`), and a final answer of `2, 3`.

If the maths appears as raw `$x^2$` **in the chat reply**, the client is fine —
the model wrote plain text instead of LaTeX. That is a prompt matter in Dify,
not a deployment problem. See the project's build log, entry L11.

## Where chat history lives

The app stores nothing itself. Three things combine to make history reappear:

| What | Where it lives | Who reads it |
|---|---|---|
| The transcript (every question and answer) | Dify's message store, keyed by `conversation_id` | `GET /messages` — the web page |
| The workflow's conversation variables (topic, diagnostic, mastery) | Dify, attached to the same conversation | Only inside the workflow |
| Which conversation is "mine" | `session_id` cookie (server-side, `HttpOnly`) and `conversationIdInfo` in `localStorage` | The web page |

Dify scopes conversations to `user = user_<APP_ID>:<session_id>`, so the cookie
is the student's identity. If it changes, `/api/conversations` returns an empty
list and the old transcript becomes unreachable — even though it still exists in
Dify. That is why the cookie is now durable (one year) instead of a session
cookie that dies when the browser closes.

**Consequences to accept knowingly:**

- **One browser profile = one student.** Two people on the same computer share
  a history. A real login is the fix if that ever matters.
- **Clearing site data, a different browser, or a different device** loses the
  pointer, not the data. The transcript is still in Dify's logs.

### Always share the production URL

```
https://hkdse-maths-tutor-web.vercel.app/
```

Every Vercel **preview** deployment gets a new hostname such as
`hkdse-maths-tutor-cssmkfx5v-oc041022.vercel.app`, and previews are protected by
Vercel Authentication — a visitor who is not signed in to your Vercel account
sees Vercel's login page, not the tutor. Cookies and `localStorage` are also
per-origin, so each preview looks like a brand-new student. Preview links are
for you; the production alias is the one to submit.

If you do need a preview to be public: **Vercel → Project → Settings →
Deployment Protection → Vercel Authentication → Disabled** (or set protection to
production only). The production alias is already public.

## About `NEXT_PUBLIC_APP_KEY`

`NEXT_PUBLIC_` variables are compiled into the JavaScript bundle, so anyone who
loads the site can read the key and call your Dify app directly. That is how
every Dify web app works — the key is the app's public credential, not an
admin secret. Consequences worth knowing:

- It cannot reach your Dify account settings, other apps, or billing.
- It can consume your app's message quota, so treat the URL as public.
- If it leaks and gets abused, go to **API Access → Reset** in Dify, then update
  the variable in Vercel and redeploy. Resetting breaks the old key instantly.

Do not put the key in this repository, in a commit message, or in a screenshot.

## Troubleshooting

| Symptom | Cause |
|---|---|
| Blank page, `401` in the browser console | `NEXT_PUBLIC_APP_KEY` missing or wrong; or the Dify app was never **Published** (the web app serves the published build, not the draft). |
| "App unavailable" / parameters fail to load | `NEXT_PUBLIC_APP_ID` or `NEXT_PUBLIC_API_URL` wrong. The URL must include `/v1`. |
| Build fails at install | `pnpm-lock.yaml` and `package.json` are out of sync. Run `pnpm install` locally and commit the lockfile. |
| Changes do not appear after a push | Vercel deploys the branch you imported. Check **Deployments** for the commit hash. |
| History survives a reload but vanishes after closing the browser | The `session_id` cookie is expiring. Fixed in this fork (`Max-Age=1 year`); if it recurs, check the `Set-Cookie` header on `/api/parameters` — it must include `Max-Age`. |
| Sidebar empty, or "App unavailable", only on a preview link | The preview is behind Vercel Authentication and/or is a different origin. Use the production alias. |
| Maths still shows `$` after this fork | The reply itself contains plain text; fix the Dify prompt, not the client. |
