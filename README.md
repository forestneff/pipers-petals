# Piper's Petals — Website

Website for **Piper's Petals**, a small-scale cut flower farm, orchard, and handmade pottery stand founded by **Faith Neff** in Coos Bay, Oregon (corner of Norby Ln & Olive Barber Rd).

Static single-page site (`index.html`, `app.js`, `styles.css`) with client-side routes:

- Home: `/` (`/#story`, `/#visit`)
- Farmstand: `/farmstand`
- Custom & Events: `/custom`
- Press / EPK: `/press`
- Shop: `/shop` (only appears once Shopify is configured, see below)

## Local Preview
```bash
node serve.mjs
```
Then open `http://127.0.0.1:4173`.

## Hosting & Domain (piperspetals.com)

The site is hosted on **GitHub Pages**, deployed by `.github/workflows/deploy-pages.yml` on every push to `main`. The domain `piperspetals.com` is registered with **Squarespace Domains**, which only needs to point DNS at GitHub.

**Order matters:** set up DNS first, then turn on the custom domain in GitHub. If you do it the other way around, the current `github.io` link redirects to a domain that doesn't resolve yet.

### 1. DNS at Squarespace
Squarespace → **Domains** → `piperspetals.com` → **DNS** → **DNS Settings**.

Delete any Squarespace default records (the "Squarespace Defaults" preset), then add:

| Host | Type  | Data                     |
|------|-------|--------------------------|
| @    | A     | 185.199.108.153          |
| @    | A     | 185.199.109.153          |
| @    | A     | 185.199.110.153          |
| @    | A     | 185.199.111.153          |
| @    | AAAA  | 2606:50c0:8000::153      |
| @    | AAAA  | 2606:50c0:8001::153      |
| @    | AAAA  | 2606:50c0:8002::153      |
| @    | AAAA  | 2606:50c0:8003::153      |
| www  | CNAME | forestneff.github.io     |

Leave any **MX** records alone: those deliver mail for `info@piperspetals.com`.

Check propagation (it can take a few minutes to a few hours):
```bash
nslookup piperspetals.com
nslookup www.piperspetals.com
```

### 2. Custom domain in GitHub
Repo → **Settings** → **Pages** → **Custom domain**: enter `piperspetals.com` and save. Once the DNS check passes, tick **Enforce HTTPS**. The certificate can take up to an hour.

Recommended: GitHub profile → **Settings** → **Pages** → **Add a domain** to verify `piperspetals.com`. This adds one TXT record at Squarespace and stops anyone else from claiming the domain on GitHub Pages.

The site detects its base path at runtime, so it works both at `forestneff.github.io/pipers-petals/` and at the domain root with no code change.

## Shopify (prepared, off by default)

`app.js` has a `SHOPIFY` config block near the top. To go live:

1. In Shopify admin, add the **Buy Button** sales channel and create a collection for the items to sell online (e.g. dried florals and pottery).
2. Copy the store domain (`something.myshopify.com`), the Storefront access token, and the collection ID from the Buy Button embed code.
3. Fill them into `SHOPIFY` and set `enabled: true`.

A **Shop** link then appears in the nav, and `/shop` renders the collection with a cart. Checkout happens on Shopify. Product prices live in Shopify, not on the site, so they stay easy to change.

## Content Notes
- Pricing is intentionally kept off the site.
- The inquiry form on `/custom` opens a pre-filled email to `info@piperspetals.com` (no backend needed).
- The logo is a placeholder stamp mark (`assets/brand/stamp-mark.svg`, also used inline in the nav and as the favicon) until the final branded logo arrives.
- Still open: the downloadable `.zip` media kit on `/press`.
