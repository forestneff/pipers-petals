# Piper's Petals — Website

Website for **Piper's Petals**, a small-scale cut flower farm, orchard, and handmade pottery stand founded by **Faith Neff** in Coos Bay, Oregon (corner of Norby Ln & Olive Barber Rd).

Static single-page site (`index.html`, `app.js`, `styles.css`) with client-side routes:

- Home: `/` (`/#story`, `/#visit`)
- Farmstand: `/farmstand`
- Custom & Events: `/custom`
- Press / EPK: `/press`
- Shop: `/shop` (Shopify products, see below)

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

## Shop (Shopify)

`/shop` is built with Shopify's **Storefront Web Components**, connected through the store's **Headless** sales channel (the storefront named "piperspetals.com" in Shopify admin). The settings are the `SHOPIFY` block near the top of `app.js`.

**Everything is managed in Shopify admin; the site needs no changes:**
- **Tabs come from collections.** Every collection published to the "piperspetals.com" channel becomes a tab. The `frontpage` collection is shown first and labeled **All**. Empty collections are hidden.
- **To add a product:** create it in Shopify, add it to a collection, and tick **piperspetals.com** under the product's *Sales channels*. A product not published to that channel won't appear, even if it's in a collection.
- **Prices, photos, options (sizes/colors), and sold-out status** all come from Shopify. Sold-out items show a disabled button.
- **Checkout** runs on Shopify's own checkout, so payments, shipping and taxes are configured in Shopify.

**About the token:** `publicAccessToken` is the Headless storefront's *public* token. It's read-only and designed to be embedded in website code. Never put the *private* token in this repo.

The components load only when someone visits `/shop`, so other pages stay light.

## Images

Every photo lives in exactly one folder under `assets/images/`, chosen by **what the photo shows**, not where it's used. One photo can appear on several pages, so sorting by page wouldn't hold up.

| Folder       | What goes in it                                   |
|--------------|---------------------------------------------------|
| `florals/`   | Cut flowers: bouquets, arrangements, buckets      |
| `garden/`    | Single blooms still growing in the cutting patch  |
| `dried/`     | Dried wreaths and mini bouquets                   |
| `pottery/`   | Vases, candles, luminaries                        |
| `homestead/` | Jams, juice, preserves, eggs, honey               |
| `stand/`     | The honor stand itself                            |
| `piper/`     | Piper (including the home-page hero crops)        |

Brand marks (logo, favicon) live separately in `assets/brand/`.

**Names:** lowercase, hyphenated, describing the photo, without repeating the folder (`pottery/vase-drip-glaze.jpg`, not `pottery/pottery-vase-drip-glaze.jpg`). A photo featuring two subjects goes where its main subject belongs. For example, `florals/bouquet-handheld-with-piper.jpg` is a bouquet with Piper in the background.

**Adding photos:**
1. Convert to JPEG, auto-rotate, fit within **1600×1600**, quality ~78, and **strip all metadata**. Phone photos carry GPS location; never commit an original.
2. Drop the result in the right folder.
3. Register it in `app.js` with `addGalleryPhoto(key, 'folder/name', category, title, caption)`, then add its key to the matching list in `GALLERIES`.

Keep originals (HEIC, full-size JPEGs, Drive zips) **outside the project folder**. The repo is public and everything in it is published to the live site. `.gitignore` blocks HEICs and zips as a backstop, but full-size JPEGs would get through.

## Content Notes
- Pricing is intentionally kept off the site.
- The inquiry form on `/custom` opens a pre-filled email to `info@piperspetals.com` (no backend needed).
- The logo is a placeholder stamp mark (`assets/brand/stamp-mark.svg`, also used inline in the nav and as the favicon) until the final branded logo arrives.
- Still open: the downloadable `.zip` media kit on `/press`.
