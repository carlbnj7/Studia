# Studia

Study Management Accounting with Jarvis, an AI study buddy powered by Claude. Deployed on Vercel.

A study app for BS Management Accounting with Jarvis, an AI study buddy powered by Claude.

## What's inside
- `index.html`: the whole app (lessons, PDF studying, flashcards, focus timer, calculators).
- `api/claude.js`: a small server function. It keeps your Claude API key secret and talks to Claude for Jarvis.
- `package.json`, `vercel.json`: settings Vercel reads.

## 1. Get a Claude API key (pay-as-you-go)
1. Go to https://platform.claude.com and sign up (this is separate from your claude.ai account).
2. Add a payment method and some credit under Billing.
3. Create an API key under API Keys. Copy it somewhere safe. Never put it in the code.

## 2. Put the project on Vercel
Option A, with GitHub (this repository):
1. The code is already in this repository.
2. On https://vercel.com, click Add New > Project, pick that repository, and click Deploy.

Option B, from your computer with the Vercel command line:
1. Install Node.js, open a terminal in this folder, then run `npx vercel` and follow the prompts.

## 3. Add the secrets in Vercel
In your project on Vercel: Settings > Environment Variables. Add:
- `ANTHROPIC_API_KEY` = your key from step 1
- `APP_PASSWORD` = an access code you choose (she types it once on each device)
- Optional: `CLAUDE_MODEL` = `claude-sonnet-5-5` for a cheaper, faster model (the default is `claude-opus-5-5`)

Then go to Deployments, open the latest one's menu, and click Redeploy so the secrets take effect.

## 4. Send her the link
Open your `https://<project>.vercel.app` (name the project "studia" on Vercel to get studia.vercel.app if it is free) link. Jarvis asks for the access code the first time. On her phone, use Share > Add to Home Screen so it opens like an app.

## Good to know
- Her progress, files and flashcards save in her browser on each device.
- Every question to Jarvis uses your API credit. Set a monthly spend limit in the Claude Console under Limits.
- Without the access code nobody can use Jarvis, even with the link.
