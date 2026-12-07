# Nexora AI — starter MVP

A responsive, installable web-app starter for the Nexora AI concept.

## Included
- Responsive dark/neon dashboard for mobile, desktop and web
- Productivity, student and freelancer tool catalogue
- Search-free category filters and saved tools (stored locally in this browser)
- Tool modal flow and a clearly labelled preview response
- Membership-plan preview
- PWA manifest and basic service worker

## Run locally
You can open `index.html` directly for the interface. For PWA/service-worker testing, serve this folder over localhost:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Important: what is not connected yet
This is a frontend MVP, not a live revenue-generating service. It does not yet include:
- Real AI generation
- Google or email authentication
- Cloud database or synced user profiles
- Payment gateway/subscriptions
- Advertising
- Production hosting, domain or native Android package

## Recommended next build steps
1. Create a backend API that calls an AI provider. Keep API keys on the server; never put secret keys in browser JavaScript.
2. Add Supabase Auth with Google and email/password sign-in, plus a database for profiles, usage and saved items.
3. Add per-user rate limits and usage tracking before exposing AI endpoints publicly.
4. Integrate a payment provider appropriate for the launch country and configure subscription webhooks.
5. Add advertising only after privacy disclosures, consent and ad-network approval are handled.
6. Deploy the web app and test installability on Android.

## Product note
Prices shown in the plan modal are proposed examples only. No payments are accepted by this starter.
