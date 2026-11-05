# Mohamed Kassab — personal portfolio

A content-driven Next.js App Router portfolio with TypeScript, Tailwind CSS, Motion, and Lucide icons. Original CSS artwork represents the projects; it is not a screenshot of their interfaces. The supplied portrait and real CV are included.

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

All portfolio copy is centralized in `src/data/`:

| File            | What to change                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `profile.ts`    | Name, hero and about copy, contact details, social links, current focus, SEO text, section headings and interface labels |
| `projects.ts`   | Project titles, summaries, descriptions, categories, tags, status, repository, optional live demo and preview            |
| `experience.ts` | Experience, roles, dates, education and GPA                                                                              |
| `skills.ts`     | Skill groups and technologies                                                                                            |
| `navigation.ts` | Navigation labels and section targets                                                                                    |

To add a project, add one object to the `projects` array with a unique `id`. Categories and filter buttons update automatically. Select `visual: 'tender'`, `'rag'`, `'agent'`, or `'detector'` for an abstract illustration. For a real preview, place an image in `public/projects/` and set `preview: '/projects/file.webp'`. A failed image falls back to the abstract artwork. Use local images; remote image hosts require explicit Next.js configuration. Add `demo: 'https://…'` only when a real demo exists. Add or remove `status` as needed. Optional `metrics` appear in the details dialog; only enter verified values.

Replace `public/mohamed-kassab.jpeg` to update the portrait, or change `profile.portrait` and `portraitAlt`. Replace `public/resume.pdf` to update your CV. The navigation uses that file with the download attribute. If removing the PDF, first set `resumeEnabled: false`; the UI then displays an unavailable CV state without a broken link.

The `phoneHref` field is the international dialing number without spaces. The display `phone` can contain spaces. Email copying uses the browser Clipboard API on HTTPS or localhost and reports failure clearly if access is unavailable. No contact form or server is needed.

Edit `src/app/globals.css` for the visual system. Tokens at the top control the palette. Responsive layouts cover mobile, tablet, and desktop. Motion is disabled for `prefers-reduced-motion`; native scrolling is preserved. Project dialogs use native modal focus containment, Escape dismissal, and return focus to their trigger.

## SEO and domain configuration

On Vercel, the assigned production URL automatically supplies the canonical metadata, Open Graph URL, sitemap, and robots sitemap reference. No API keys are needed. For a custom domain, set SITE_URL to the real HTTPS origin and redeploy. Locally, SITE_URL is optional; without an origin, no canonical URL is invented.

The monogram favicon is `src/app/icon.svg`. The social preview is generated locally by `src/app/opengraph-image.tsx`. Main metadata is in `layout.tsx` and uses `profile.seo`.

## GitHub ownership and Vercel

The site is live at https://mohamed-kassab-portfolio.vercel.app.

Source repository: https://github.com/Mohamed934789/mohamed-kassab-portfolio. The main branch is connected to the existing Vercel project. For future updates, edit the source, run the checks above, commit, and push. See DEPLOYMENT.md for the verified release state and local OneDrive build workaround.

## Honest content and verification

The Samsung entry uses the supplied July 2026 start date. Other unspecified experience dates remain explicitly unconfirmed. The Microsoft Student Club role is former involvement. Fake Job Detector metrics are supplied reported results, not independently reproduced benchmarks. No live demos, clients, testimonials, or proficiency percentages are invented.

Before each release, check the mobile menu, project filters, modal open/close and keyboard focus, copy email, real CV PDF, contact links, and external repository visibility. Validate at 360px, 768px, and desktop widths. No Lighthouse score is claimed without a measurement.
