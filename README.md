# Northstar — Website

Marketing + legal website for **Northstar**, a self-improvement app.
Plain HTML, CSS and JavaScript. **No build step, no dependencies, no npm install.**
Double-click `index.html` and it works.

---

## Folder structure

```
NorthstarWebsite/
├── index.html              # Home — hero, features, screenshots, testimonials, FAQ, CTA
├── about.html              # About Northstar + founder + mission
├── privacy.html            # Privacy policy (Firebase, Google Sign-In, Firestore)
├── terms.html              # Terms & conditions (incl. Pro subscription + liability)
├── delete-account.html     # Account deletion request — REQUIRED by Google Play
├── contact.html            # Contact / support + front-end form
├── 404.html                # Not-found page
│
├── robots.txt              # Search-engine rules + sitemap pointer
├── sitemap.xml             # All 6 indexable pages
├── site.webmanifest        # PWA / installable metadata
├── .nojekyll               # Tells GitHub Pages to serve files as-is
│
└── assets/
    ├── css/style.css       # Entire design system (tokens at the top)
    ├── js/config.js        # ← EDIT THIS: email, store links
    ├── js/main.js          # Nav, scroll reveal, copy buttons, forms
    └── img/
        ├── favicon.svg
        └── og-image.svg    # Social share card
```

---

## 1. Setup — do these three things first

### a) Set your email and store links

Open **`assets/js/config.js`**. This is the only file you need to touch for contact
details — the values are injected into every page automatically.

```js
window.NORTHSTAR = {
  email: "mrcingstudio@gmail.com",
  playStoreUrl: "#",   // paste your Play Store link when the app is live
  appStoreUrl: "#",    // leave "#" if Android-only
  companyName: "Northstar"
};
```

While `playStoreUrl` is `"#"`, every Download button shows *"Launching soon — stay tuned"*
instead of going to a dead link. Paste the real URL and they all become live at once.

### b) Set your domain (important for SEO)

The pages ship with `https://northstar-app.com` as a placeholder in the canonical tags,
Open Graph tags, `sitemap.xml` and `robots.txt`. Replace it with your real URL.

From a terminal in this folder (Git Bash / macOS / Linux):

```bash
grep -rl "northstar-app.com" . | xargs sed -i "s|https://northstar-app.com|https://YOUR-REAL-DOMAIN.com|g"
```

Or just Find & Replace `https://northstar-app.com` across all files in your editor
(VS Code: `Ctrl+Shift+H`).

> On GitHub Pages without a custom domain the URL is
> `https://YOUR-USERNAME.github.io/REPO-NAME` — use exactly that, no trailing slash.

### c) Drop in real screenshots

The phone mockups on the home page are pure CSS placeholders. To swap one for a real
screenshot, find a `.phone-screen` block and replace its contents:

```html
<div class="phone">
  <div class="phone-screen">
    <img src="assets/img/screenshot-home.png" alt="Northstar home screen">
  </div>
</div>
```

Use PNGs around 1080×2280. The styling handles the rest.

---

## 2. Deploy to GitHub Pages

1. Create a new repository on GitHub — e.g. `northstar-website`. Make it **Public**.
2. Upload every file and folder from this directory to the repo root
   (**Add file → Upload files → drag everything in → Commit changes**).
   Make sure `index.html` sits at the top level, not inside a sub-folder.
3. Go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**.
5. Branch: **main**, folder: **/ (root)** → **Save**.
6. Wait ~1 minute. Your site is live at
   `https://YOUR-USERNAME.github.io/northstar-website/`

**Custom domain (optional):** in Settings → Pages → Custom domain, enter your domain,
then add a `CNAME` DNS record at your registrar pointing to `YOUR-USERNAME.github.io`.
Tick **Enforce HTTPS** once the certificate is issued.

If you prefer the command line:

```bash
git init && git add . && git commit -m "Northstar website" && git branch -M main
```

```bash
git remote add origin https://github.com/YOUR-USERNAME/northstar-website.git && git push -u origin main
```

---

## 3. Deploy to Vercel (alternative — 60 seconds, free HTTPS)

1. Push the folder to GitHub as above.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Framework preset: **Other**. Build command: **leave empty**. Output directory: **leave empty**.
4. Click **Deploy**.

Vercel serves the static files directly and gives you a `*.vercel.app` HTTPS URL.
Add a custom domain under **Project → Settings → Domains**.

> Netlify works identically: drag this folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

---

## 4. After going live — SEO checklist

- [ ] Replace the placeholder domain everywhere (step 1b).
- [ ] Submit `https://YOUR-DOMAIN/sitemap.xml` in
      [Google Search Console](https://search.google.com/search-console) → Sitemaps.
- [ ] Request indexing for the homepage in Search Console → URL Inspection.
- [ ] Test social previews at [opengraph.xyz](https://www.opengraph.xyz/).
- [ ] Run [PageSpeed Insights](https://pagespeed.web.dev/) — this site should score 95+.
- [ ] Convert `assets/img/og-image.svg` to a **1200×630 PNG** and update the
      `og:image` / `twitter:image` tags. Facebook, WhatsApp and LinkedIn do not
      render SVG share cards. (Free: open the SVG in a browser, screenshot, or use
      [cloudconvert.com/svg-to-png](https://cloudconvert.com/svg-to-png).)
- [ ] Add the `delete-account.html` URL to your Play Console **Data safety** form
      under *Account deletion*.
- [ ] Add `privacy.html` as the privacy policy URL in Play Console.

---

## 5. Editing guide

| I want to change… | Open this |
|---|---|
| Email address, store links | `assets/js/config.js` |
| Colors, fonts, spacing, radius | `:root` at the top of `assets/css/style.css` |
| Headline / hero copy | `index.html`, `<section class="hero">` |
| Features | `index.html`, `<section id="features">` |
| Testimonials | `index.html`, `<section id="testimonials">` |
| Founder bio | `about.html`, `<section>` with `class="founder"` |
| Legal text | `privacy.html` / `terms.html` |
| Navigation links | the `<header>` block — **it is duplicated on every page**, so update all 7 HTML files |
| Footer links | the `<footer>` block — same, all 7 files |

**Accent color** — change two lines in `style.css`:

```css
--gold:      #f5c451;
--gold-deep: #e0a93b;
```

Everything (buttons, icons, glows, the star) re-themes from those.

---

## 6. Making the contact form send real emails (optional)

Right now both forms open the visitor's own mail app with the message pre-filled — no
server, nothing to leak, works offline. If you'd rather receive submissions in an inbox
without the user's mail client opening:

1. Create a free form endpoint at [formspree.io](https://formspree.io) or
   [web3forms.com](https://web3forms.com).
2. In `contact.html`, add the endpoint to the form tag and remove `data-mailto`:
   ```html
   <form class="form" action="https://formspree.io/f/YOUR_ID" method="POST">
   ```
   The existing field `name` attributes (`name`, `email`, `topic`, `message`) work as-is.

---

## Notes

- Testimonials on the home page are **placeholder copy from early testers** — replace
  them with real reviews before any paid advertising, and never present invented
  quotes as verified customer reviews.
- The founder bio in `about.html` is a first draft; rewrite it in your own voice.
- Legal pages are a solid, standard starting point covering Firebase, Google Sign-In,
  Firestore, subscriptions and liability. They are **not legal advice** — have a
  lawyer review them if you take payments at scale.
- Tested against modern Chrome, Firefox, Safari and Edge. Degrades gracefully
  without JavaScript (content stays visible; only nav toggle and copy buttons need JS).
