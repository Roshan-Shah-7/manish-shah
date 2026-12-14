# Manish Shah — Portfolio

A static portfolio site for Manish Shah, a Sydney-based Social Worker and Mental
Health Clinician. Built with [Astro](https://astro.build).

## Pages

| Route         | Description                                                        |
| :------------ | :----------------------------------------------------------------- |
| `/`           | Home — hero slider, dark About, current practice, philosophy, areas |
| `/experience` | Featured roles, earlier jobs ledger, skills, community photos      |
| `/gallery`    | Full-width photo wall with click-to-enlarge viewer                 |
| `/404`        | Not-found page                                                      |

## Project Structure

```text
public/            Static assets served as-is (favicon, robots.txt)
src/assets/        Images processed and optimised by Astro
                   (gallery/ photos appear on the Gallery page automatically)
src/components/    Header, Footer and intro loader
src/layouts/       Shared HTML shell, meta tags and scroll-reveal script
src/pages/         Routes (index, experience, gallery, 404) — markup + data only
src/styles/        global.css (shared) + one stylesheet per page
src/scripts/       Page behaviour (animations, slider, viewer, scrollspy)
```

## Commands

```sh
npm install        # Install dependencies
npm run dev        # Start the dev server at http://localhost:4321
npm run build      # Build the production site to ./dist
npm run preview    # Preview the production build locally
```

The dev server can also be managed from the command line:

```sh
astro dev --background
astro dev status
astro dev logs
astro dev stop
```

## Editing content

- **Page content** (roles, skills, qualifications, contact details) lives in the
  frontmatter arrays at the top of each file in `src/pages/`.
- **Portrait and hero photograph** — replace `src/assets/manish.jpeg` or
  `src/assets/hero.jpeg`; Astro regenerates responsive WebP versions at build
  time.
- **Gallery** — drop photographs into `src/assets/gallery/`; they appear on
  the Gallery page automatically, in filename order. No captions are shown.
- **Design tokens** — colours, spacing and fonts are defined in
  `src/styles/global.css`.
- **Contact** — email and phone links open the visitor's mail or phone app.
  Nothing is submitted to or stored on the site.

## Deployment (GitHub Pages)

The site deploys itself: every push to `main` triggers
`.github/workflows/deploy.yml`, which builds the site and publishes it to
**https://roshan-shah-7.github.io/manish-shah/**

One-time setup (only if it isn't already done): in the GitHub repo go to
**Settings → Pages → Build and deployment → Source: GitHub Actions**.

Because this is a project site, it lives under the `/manish-shah/` path.
That is configured in `astro.config.mjs` (`site` + `base`), and internal
links are built from `import.meta.env.BASE_URL`, so routes work both
locally and live. If a custom domain is ever connected, change `site` to
that domain and remove `base`.

`npm run build` still produces the same static site in `dist/` for any
other static host, subject to the same `site`/`base` settings.
