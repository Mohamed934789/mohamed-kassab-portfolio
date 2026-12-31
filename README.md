# Mohamed Kassab — personal portfolio

A Next.js App Router portfolio that is built in front of the visitor by a swarm of cursor "agents". Scrolling moves through the portrait's eye into a WebGL scene (Three.js), then out to the projects.

## Run locally

Use Node.js 20.9 or newer (Node 24 is recommended for this checkout).

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. To verify and serve a production build:

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Edit the portfolio

All copy lives in `src/data/`:

| File | What to change |
| --- | --- |
| `profile.ts` | Name, hero and about copy, education, contact links, SEO, and the Data / Reasoning / Action lines |
| `projects.ts` | Main projects (text, tags, repository, demo, optional real screenshot) and the shorter "Also built" list |
| `experience.ts` | Experience, newest first; `current: true` highlights an entry |
| `skills.ts` | Skill groups, shown both as a list and on the sphere |

Replace `public/resume.pdf` to update the CV.

## How it works

- `src/lib/agents.ts` draws a box around every element with a `data-build` attribute, then adds the `built` class. Values: `wipe`, `fade`, `pop`, `photo`. If JavaScript never starts, everything is shown.
- `src/components/hero.tsx` drives the scroll sequence. `EYE` holds the iris position inside `public/media/portrait.webp`; update it if the portrait changes.
- `src/lib/eye-pass.ts` draws the iris close-up. The photo has only about 19 pixels there, so the detail is generated, in the colour of the real eye.
- `src/lib/neural-scene.ts` is the particle scene. It is loaded on demand and uses fewer particles on phones.
- `portrait.webp` is the original photo with its background removed and exposure lifted. The red and blue edge light are separate layers, so the face itself is untouched.
- `prefers-reduced-motion` turns off the agents, the 3D scene and smooth scrolling, and shows the same content as a normal page.

## SEO and domain configuration

On Vercel, the assigned production URL automatically supplies the canonical metadata, Open Graph URL, sitemap, and robots sitemap reference. No API keys are needed. For a custom domain, set SITE_URL to the real HTTPS origin and redeploy. Locally, SITE_URL is optional; without an origin, no canonical URL is invented.

The monogram favicon is `src/app/icon.svg`. The social preview is generated locally by `src/app/opengraph-image.tsx`. Main metadata is in `layout.tsx` and uses `profile.seo`.

## GitHub ownership and Vercel

The site is live at https://mohamed-kassab-portfolio.vercel.app.

Source repository: https://github.com/Mohamed934789/mohamed-kassab-portfolio. The main branch is connected to the existing Vercel project. For future updates, edit the source, run the checks above, commit, and push. See DEPLOYMENT.md for the verified release state and local OneDrive build workaround.

## Presenter mode

Open `/?reel` to have the page play through itself in about 53 seconds. Add `=fast` (`/?reel=fast`) for a 40-second version. It hides the build controls and is meant for filming the screen. Timings are the `desktop` list in `src/components/reel.tsx`.

## Honest content

The four project demos are illustrations with sample data and are labelled that way. The "Real screenshot" buttons use an actual screenshot. The blueprint slider shows real Munaqasa AI screens running on the test data from its repository; `src/data/blueprints.json` holds the element boxes measured from those pages. Munaqasa AI figures come from the evaluation results in its repository, and Fake Job Detector figures are the reported test results from its own.
