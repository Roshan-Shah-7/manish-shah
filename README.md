# Manish Shah — Portfolio

A static portfolio site for Manish Shah, a Sydney-based Social Worker and Mental
Health Clinician. Built with [Astro](https://astro.build).

## Pages

| Route         | Description                                                        |
| :------------ | :----------------------------------------------------------------- |
| `/`           | Home — hero, about, current roles, philosophy, areas of practice    |
| `/experience` | Experience timeline, education, skills, qualifications, community   |
| `/gallery`    | Gallery collection, ready for photographs and community moments     |
| `/404`        | Not-found page                                                      |

## Project Structure

```text
public/            Static assets served as-is (favicon, robots.txt)
src/assets/        Images processed and optimised by Astro
src/components/    Header, Footer and intro loader
src/layouts/       Shared HTML shell, meta tags and scroll-reveal script
src/pages/         Routes (index, experience, gallery, 404)
src/styles/        Global design tokens, layout, buttons and shared elements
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
- **Gallery** — add photographs and captions to `src/pages/gallery.astro`.
- **Design tokens** — colours, spacing and fonts are defined in
  `src/styles/global.css`.
- **Contact** — email and phone links open the visitor's mail or phone app.
  Nothing is submitted to or stored on the site.

## Deployment

`npm run build` produces a fully static site in `dist/` that can be deployed to
any static host (Netlify, Cloudflare Pages, GitHub Pages, Vercel, etc.). Set the
`site` option in `astro.config.mjs` to your production URL when it is available
so canonical and social metadata can be generated.
